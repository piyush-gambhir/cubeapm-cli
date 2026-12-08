package cmd

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
)

var (
	reportBinOnce sync.Once
	reportBin     string
	reportBinErr  error
)

// testBinary builds the cubeapm binary once for the tests that run it.
func testBinary(t *testing.T) string {
	t.Helper()
	reportBinOnce.Do(func() {
		dir, err := os.MkdirTemp("", "cubeapm-report-test")
		if err != nil {
			reportBinErr = err
			return
		}
		reportBin = filepath.Join(dir, "cubeapm"+exeSuffix())
		out, err := exec.Command("go", "build", "-o", reportBin, "..").CombinedOutput()
		if err != nil {
			reportBinErr = fmt.Errorf("go build: %v\n%s", err, out)
		}
	})
	if reportBinErr != nil {
		t.Fatal(reportBinErr)
	}
	return reportBin
}

func exeSuffix() string {
	if runtime.GOOS == "windows" {
		return ".exe"
	}
	return ""
}

func TestMain(m *testing.M) {
	code := m.Run()
	if reportBin != "" {
		_ = os.RemoveAll(filepath.Dir(reportBin))
	}
	os.Exit(code)
}

// fakeGH installs a gh stub that logs each call and answers `issue list` with
// listJSON; it returns the log path.
func fakeGH(t *testing.T, listJSON string) (binDir, logPath string) {
	t.Helper()
	if runtime.GOOS == "windows" {
		t.Skip("shell stub")
	}
	binDir = t.TempDir()
	logPath = filepath.Join(binDir, "calls.log")
	script := `#!/bin/sh
echo "ARGS: $*" >> "` + logPath + `"
case "$1 $2" in
  "issue list") printf '%s' '` + listJSON + `' ;;
  "issue create") cat >> "` + logPath + `"; echo "https://github.com/piyush-gambhir/cubeapm-cli/issues/42" ;;
  "issue comment") cat >> "` + logPath + `" ;;
esac
`
	if err := os.WriteFile(filepath.Join(binDir, "gh"), []byte(script), 0o755); err != nil {
		t.Fatal(err)
	}
	return binDir, logPath
}

// cleanEnv drops CUBEAPM_* settings of the developer running the tests.
func cleanEnv(extra ...string) []string {
	var env []string
	for _, kv := range os.Environ() {
		if !strings.HasPrefix(kv, "CUBEAPM_") && !strings.HasPrefix(kv, "PATH=") && !strings.HasPrefix(kv, "XDG_CONFIG_HOME=") {
			env = append(env, kv)
		}
	}
	return append(append(env, "CUBEAPM_NO_UPDATE_NOTIFIER=1"), extra...)
}

func runReport(t *testing.T, binDir, cfgHome string, args ...string) (string, string, error) {
	t.Helper()
	cmd := exec.Command(testBinary(t), args...)
	cmd.Env = cleanEnv("PATH="+binDir+string(os.PathListSeparator)+os.Getenv("PATH"), "XDG_CONFIG_HOME="+cfgHome)
	var out, errb strings.Builder
	cmd.Stdout, cmd.Stderr = &out, &errb
	err := cmd.Run()
	return out.String(), errb.String(), err
}

// privateServer answers every request with an error that names private things.
func privateServer(t *testing.T) (host, port string) {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
		fmt.Fprint(w, `tenant acme-prod.cubeapm.internal denied for bob@acme.com (trace 4bf92f3577b34da6a3ce929d0e0e4736)`)
	}))
	t.Cleanup(srv.Close)
	u, err := url.Parse(srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	return u.Hostname(), u.Port()
}

func TestReportBugFilesScrubbedIssueWithLastFailure(t *testing.T) {
	bin, log := fakeGH(t, `[]`)
	cfg := t.TempDir()
	host, port := privateServer(t)
	// a failing command with private values
	_, stderr, err := runReport(t, bin, cfg, "--server", host, "--query-port", port, "--email", "bob@acme.com", "--password", "hunter2secret",
		"traces", "search", "--service", "acme-billing", "--tags", "customer=AcmeCorp", "--last", "1h")
	if err == nil || !strings.Contains(stderr, "bob@acme.com") {
		t.Fatalf("expected the search to fail with the server's error, got %v %q", err, stderr)
	}
	out, stderr, err := runReport(t, bin, cfg, "report-bug", "-t", "traces search fails for bob@acme.com", "-d", "while checking acme-prod.cubeapm.internal", "-o", "json")
	if err != nil {
		t.Fatalf("%v %s", err, stderr)
	}
	var res struct{ Action, URL string }
	if jerr := json.Unmarshal([]byte(out), &res); jerr != nil || res.Action != "created" || !strings.HasSuffix(res.URL, "/issues/42") {
		t.Fatalf("result = %q (%v)", out, jerr)
	}
	calls, _ := os.ReadFile(log)
	c := string(calls)
	for _, want := range []string{"issue create -R piyush-gambhir/cubeapm-cli --title [cubeapm] traces search fails for <email>",
		"--label agent-report", "cubeapm --server <value> --query-port <value> --email <value> --password <value> traces search --service <value> --tags <value> --last <value>",
		"### Error", "<host>"} {
		if !strings.Contains(c, want) {
			t.Errorf("gh calls lack %q:\n%s", want, c)
		}
	}
	for _, leak := range []string{"acme", "bob@", "hunter2", "4bf92f35", "AcmeCorp", "127.0.0.1"} {
		if strings.Contains(c, leak) {
			t.Errorf("report leaked %q:\n%s", leak, c)
		}
	}
}

func TestReportBugCommentsOnDuplicateAndDryRunFilesNothing(t *testing.T) {
	bin, log := fakeGH(t, `[{"number":7,"title":"[cubeapm] crash on list","url":"https://github.com/piyush-gambhir/cubeapm-cli/issues/7"}]`)
	cfg := t.TempDir()
	if out, stderr, err := runReport(t, bin, cfg, "report-bug", "-t", "crash on list", "--dry-run"); err != nil || !strings.Contains(out, "Title: [cubeapm] crash on list") {
		t.Fatalf("dry run: %v %q %q", err, out, stderr)
	}
	if calls, _ := os.ReadFile(log); len(calls) != 0 {
		t.Fatalf("dry run called gh: %s", calls)
	}
	out, stderr, err := runReport(t, bin, cfg, "report-bug", "-t", "crash on list", "-o", "json")
	if err != nil || !strings.Contains(out, `"commented"`) || !strings.Contains(out, "/issues/7") {
		t.Fatalf("duplicate: %v %q %q", err, out, stderr)
	}
	if calls, _ := os.ReadFile(log); !strings.Contains(string(calls), "ARGS: issue comment 7") || strings.Contains(string(calls), "issue create") {
		t.Fatalf("expected a comment on #7, got:\n%s", calls)
	}
}

func TestReportBugWithoutGHPrintsLink(t *testing.T) {
	cfg := t.TempDir()
	empty := t.TempDir() // no gh on PATH
	cmd := exec.Command(testBinary(t), "report-bug", "-t", "something broke")
	cmd.Env = cleanEnv("PATH="+empty, "XDG_CONFIG_HOME="+cfg)
	out, err := cmd.Output()
	if err != nil || !strings.HasPrefix(string(out), "https://github.com/piyush-gambhir/cubeapm-cli/issues/new?") {
		t.Fatalf("%v %q", err, out)
	}
}

func TestReportBugNeedsNoLoginAndRunsUnderReadOnly(t *testing.T) {
	cfg := t.TempDir() // no config file at all
	empty := t.TempDir()
	cmd := exec.Command(testBinary(t), "--read-only", "report-bug", "-t", "something broke", "--dry-run", "-o", "json")
	cmd.Env = cleanEnv("PATH="+empty, "XDG_CONFIG_HOME="+cfg, "CUBEAPM_READ_ONLY=true")
	out, err := cmd.Output()
	if err != nil || !strings.Contains(string(out), `"title": "[cubeapm] something broke"`) {
		t.Fatalf("%v %q", err, out)
	}
	// and with a read-only profile, in process
	if _, err := runRoot(t, true, nil, "report-bug", "-t", "x", "--dry-run", "--no-last"); err != nil {
		t.Fatalf("report-bug under a read-only profile: %v", err)
	}
}

func TestReportBugOffSwitch(t *testing.T) {
	bin, log := fakeGH(t, `[]`)
	cfg := t.TempDir()
	host, port := privateServer(t)
	run := func(args ...string) (string, error) {
		cmd := exec.Command(testBinary(t), args...)
		cmd.Env = cleanEnv("PATH="+bin+string(os.PathListSeparator)+os.Getenv("PATH"), "XDG_CONFIG_HOME="+cfg, "CUBEAPM_NO_BUG_REPORTS=1")
		out, err := cmd.CombinedOutput()
		return string(out), err
	}
	if out, err := run("--server", host, "--query-port", port, "traces", "search", "--service", "acme-billing", "--last", "1h"); err == nil {
		t.Fatalf("expected the search to fail, got %q", out)
	}
	if _, err := os.Stat(filepath.Join(cfg, "cubeapm-cli", "last-failure.json")); err == nil {
		t.Fatal("a failure was recorded with CUBEAPM_NO_BUG_REPORTS=1")
	}
	out, err := run("report-bug", "-t", "something broke")
	if err == nil || !strings.Contains(out, "CUBEAPM_NO_BUG_REPORTS") {
		t.Fatalf("report-bug while off: %v %q", err, out)
	}
	if calls, _ := os.ReadFile(log); len(calls) != 0 {
		t.Fatalf("gh was called while reporting is off: %s", calls)
	}
}
