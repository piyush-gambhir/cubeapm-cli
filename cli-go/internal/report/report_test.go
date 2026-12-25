package report

import (
	"errors"
	"net/url"
	"os"
	"runtime"
	"strings"
	"testing"
)

var allowed = []string{"api.linear.app", "linear.app", "github.com"}

func TestScrubRemovesSensitiveData(t *testing.T) {
	in := `POST https://acme.internal.corp/api?key=abc failed for jane.doe@acme.com from 10.2.3.4:8080
Authorization: Bearer lin_oauth_8f3a9c2b1d4e5f60718293a4b5c6d7e8
api_key=lin_api_ZZZZZZZZZZZZZZZZZZZZZZZZZZZZ token: ghp_abcdefghijklmnopqrstuvwxyz123456
issue ENG-1234 "Customer Acme churn risk" in team 'Payments' id 0b1918be-874a-49dd-85f7-081d8d051f0a
jwt eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U
host grafana.soylent.ai and db.prod.svc, file /Users/piyush/code/x.go, sha 0123456789abcdef0123
secret-ish Zx9Qw8Er7Ty6Ui5Op4As3Df2Gh1Jk0LmNbVcXzAsDf
phone +1 (415) 555-0123 or 14155550123, waba 102290129340398, account 987654321
lookup cubeapm.globex.fr and proxy shop.initech.co.jp and es.umbrella.online, also api.hooli.zorb and wonka.invalid`
	out := Scrub(in, allowed)
	for _, leak := range []string{"acme", "jane", "10.2.3.4", "lin_oauth_", "lin_api_", "ghp_", "ENG-1234", "Customer",
		"Payments", "0b1918be", "eyJhbGci", "soylent", "db.prod", "/Users/piyush/", "0123456789abcdef", "Zx9Qw8Er7",
		"415", "14155550123", "102290129340398", "987654321", "globex", "initech", "umbrella", "hooli", "wonka"} {
		if strings.Contains(out, leak) {
			t.Errorf("scrubbed text still contains %q:\n%s", leak, out)
		}
	}
	for _, kept := range []string{"failed for", "<email>", "<ip>", "<token>", "<KEY-n>", "<id>", "<url>", "<host>"} {
		if !strings.Contains(out, kept) {
			t.Errorf("scrubbed text lacks %q:\n%s", kept, out)
		}
	}
}

func TestScrubKeepsAllowedHostsAndUsefulText(t *testing.T) {
	in := "linear API error (status 400) from https://api.linear.app/graphql: Argument Validation Error\n" +
		"panic: runtime error\ngoroutine 1 [running]:\ngithub.com/piyush-gambhir/linear-cli/cli-go/cmd.Execute()\n\t/build/cmd/root.go:263"
	in += "\nat 2026-12-08T18:04:20Z took 1500ms, retry 3 of 4, status 429, see README.md and main.go:12, field issue.id"
	out := Scrub(in, allowed)
	for _, kept := range []string{"2026-12-08T18:04:20Z", "1500ms", "status 429", "https://api.linear.app/<path>", "Argument Validation Error", "status 400", "README.md", "main.go:12", "issue.id",
		"github.com/piyush-gambhir/linear-cli/cli-go/cmd.Execute", "root.go:263"} {
		if !strings.Contains(out, kept) {
			t.Errorf("lost %q:\n%s", kept, out)
		}
	}
}

func TestMaskArgsKeepsOnlyCommandWordsAndFlagNames(t *testing.T) {
	commands := map[string]bool{"issue": true, "create": true}
	isCmd := func(w string, depth int) bool { return commands[w] }
	takes := func(f string) bool { return f == "t" || f == "team" || f == "label" || f == "o" }
	got := MaskArgs("linear", []string{"issue", "create", "-t", "Fix Acme login", "--team=ENG", "--label", "secret",
		"--allow-duplicate", "-o", "json", "extra positional"}, isCmd, takes)
	want := "linear issue create -t <value> --team=<value> --label <value> --allow-duplicate -o <value> <value>"
	if got != want {
		t.Fatalf("got  %s\nwant %s", got, want)
	}
	// a positional value that happens to equal a command word after the path stays masked
	if got := MaskArgs("linear", []string{"issue", "get", "create"}, func(w string, d int) bool { return d < 2 && (w == "issue" || w == "get") }, takes); got != "linear issue get <value>" {
		t.Fatalf("got %s", got)
	}
}

func TestRecordAndReadLastFailureIsScrubbedAndPrivate(t *testing.T) {
	c := Config{App: "linear", Dir: t.TempDir(), Version: "1.0.0", AllowedHosts: allowed}
	if _, err := LastFailure(c); err == nil {
		t.Fatal("expected an error before anything is recorded")
	}
	RecordFailure(c, "linear issue get <value>", errors.New("issue ACME-9 not found for bob@acme.com"))
	f, err := LastFailure(c)
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(f.Error, "bob@") || strings.Contains(f.Error, "ACME-9") || f.Command != "linear issue get <value>" {
		t.Fatalf("failure = %+v", f)
	}
	if info, err := os.Stat(failurePath(c)); err != nil || (runtime.GOOS != "windows" && info.Mode().Perm() != 0o600) {
		t.Fatalf("failure file perms: %v %v", info, err)
	}
}

func TestPreviewAndLinkFallback(t *testing.T) {
	c := Config{App: "linear", Repo: "owner/linear-cli", Dir: t.TempDir(), Version: "1.2.3", Commit: "abcdef1234567", Auth: "oauth2", AllowedHosts: allowed}
	r := Report{Title: "issue create fails for jane@acme.com", Description: "Ran create in team ENG-1", Failure: &Failure{Command: "linear issue create -t <value>", Error: "boom", At: "2026-01-01T00:00:00Z"}}
	title, body := Preview(c, r)
	if title != "[linear] issue create fails for <email>" {
		t.Fatalf("title = %q", title)
	}
	for _, want := range []string{"### Failed command", "linear issue create -t <value>", "### Error", "boom", "linear 1.2.3 (commit abcdef1)", "auth: oauth2"} {
		if !strings.Contains(body, want) {
			t.Errorf("body lacks %q:\n%s", want, body)
		}
	}
	u, err := url.Parse(newIssueURL(c, title, body))
	if err != nil || u.Host != "github.com" || u.Path != "/owner/linear-cli/issues/new" || u.Query().Get("labels") != Label || u.Query().Get("title") != title {
		t.Fatalf("link = %v %v", u, err)
	}
}

func TestDailyLimit(t *testing.T) {
	c := Config{App: "linear", Repo: "owner/x", Dir: t.TempDir()}
	for i := 0; i < DailyLimit; i++ {
		if err := checkLimit(c); err != nil {
			t.Fatalf("report %d refused: %v", i, err)
		}
		recordSubmission(c)
	}
	if err := checkLimit(c); err == nil || !strings.Contains(err.Error(), "limit") {
		t.Fatalf("limit not enforced: %v", err)
	}
}

func TestSubmitNeedsTitle(t *testing.T) {
	if _, err := Submit(Config{App: "x", Repo: "o/x", Dir: t.TempDir()}, Report{}); err == nil {
		t.Fatal("expected a title error")
	}
}

func TestScrubMaximumProtection(t *testing.T) {
	in := `index [acme-customers-2026] missing; project Globex not found in workspace initech-prod
ticket 987654 and pin 560034, local phone 9876 5432, trace AbCdEf123456XyZ, project id a1B2c3D4e5
user Ramesh, customer Müller GmbH, खाता नहीं मिला, {"message":"no access for Initech","code":"E42"}
dashboard abc-def-123 in folder Ops/Payments, called "Q3 revenue"`
	out := Scrub(in, allowed)
	for _, leak := range []string{"acme", "Globex", "initech", "Initech", "987654", "560034", "9876", "5432", "AbCdEf123456XyZ",
		"a1B2c3D4e5", "Ramesh", "Müller", "खाता", "abc-def-123", "Payments", "Q3 revenue"} {
		if strings.Contains(out, leak) {
			t.Errorf("scrubbed text still contains %q:\n%s", leak, out)
		}
	}
	for _, kept := range []string{"index [<text>] missing", "not found in workspace", `{"message":"<text>","code":"<text>"}`} {
		if !strings.Contains(out, kept) {
			t.Errorf("scrubbed text lacks %q:\n%s", kept, out)
		}
	}
}

func TestScrubKeepsOrdinaryErrorText(t *testing.T) {
	for _, s := range []string{
		"503 Service Unavailable", "user not found", "project does not exist", "Application Default Credentials not found",
		"goroutine 1 [running]:", "at 2026-12-08 18:04:20 (v1.22.3, go1.26.0)", "invalid value for team: must be a key",
		"the access token is missing the read scope", "[security_exception] action [indices:admin/get] is unauthorized",
		"Entity not found: Project - Could not find referenced Project.",
		"cmd.newIssueListCmd.func1(0x140001a2c08, {0x1400019e1e0, 0x0, 0x2})",
		"no Jira site configured. Run jira auth login", "skipped_shards=3 skip_unavailable ghost pkill", "read ~/.config/x/app.config.yaml and go.mod",
	} {
		if got := Scrub(s, allowed); got != s {
			t.Errorf("Scrub(%q) = %q; want it unchanged", s, got)
		}
	}
}

func TestMaskArgsValuesAndScrubValues(t *testing.T) {
	isCmd := func(w string, depth int) bool { return w == "job" || w == "get" }
	takes := func(f string) bool { return f == "folder" }
	masked, values := MaskArgsValues("x", []string{"job", "get", "acme-prod/deploy-api", "--folder", "Payments", "--tag=blue-team"}, isCmd, takes)
	if masked != "x job get <value> --folder <value> --tag=<value>" {
		t.Fatalf("masked = %s", masked)
	}
	got := ScrubValues("job acme-prod/deploy-api not found; deploy-api has no folder payments (blue-team)", values)
	for _, leak := range []string{"acme-prod", "deploy-api", "payments", "blue-team"} {
		if strings.Contains(strings.ToLower(got), leak) {
			t.Errorf("ScrubValues kept %q: %s", leak, got)
		}
	}
	if !strings.Contains(got, "not found") || !strings.Contains(got, "has no folder") {
		t.Errorf("ScrubValues lost the message: %s", got)
	}
}

func TestDisabledTurnsReportingOff(t *testing.T) {
	c := Config{App: "my-cli", Repo: "o/x", Dir: t.TempDir()}
	for _, env := range []string{"MY_CLI_NO_BUG_REPORTS", "NO_BUG_REPORTS"} {
		t.Run(env, func(t *testing.T) {
			t.Setenv(env, "1")
			if off, by := Disabled(c.App); !off || by != env {
				t.Fatalf("Disabled = %v %q", off, by)
			}
			RecordFailure(c, "x y", errors.New("boom"))
			if _, err := os.Stat(failurePath(c)); err == nil {
				t.Fatal("a failure was recorded while reporting is off")
			}
			if _, err := Submit(c, Report{Title: "t"}); err == nil || !strings.Contains(err.Error(), env) {
				t.Fatalf("Submit while off: %v", err)
			}
		})
	}
	t.Setenv("NO_BUG_REPORTS", "0")
	if off, _ := Disabled(c.App); off {
		t.Fatal("NO_BUG_REPORTS=0 should leave reporting on")
	}
}

func TestScrubValuesIsExactAndReadable(t *testing.T) {
	values := []string{"value", "json", "100", "text", "Globex Rollout", "acme-prod/api"}
	in := "issue value not found; output json, limit 100; project Globex Rollout; job acme-prod/api and acme-prod; valuejson globexy"
	want := "issue <value> not found; output json, limit 100; project <value>; job <value> and <value>; valuejson globexy"
	if got := ScrubValues(in, values); got != want {
		t.Fatalf("got  %s\nwant %s", got, want)
	}
	// placeholders left by Scrub stay intact even when a value matches their name
	if got := ScrubValues("see <url> and <text> for text", []string{"url", "text", "for"}); got != "see <url> and <text> <value> text" {
		t.Fatalf("placeholders: %s", got)
	}
	// a value inside a URL: Scrub runs first, so the URL is replaced whole
	c := Config{App: "x", Dir: t.TempDir(), Values: []string{"zorblax-payments"}}
	RecordFailure(c, "x job get <value>", errors.New("GET http://jenkins.local/job/zorblax-payments/api: 404 for zorblax-payments"))
	if f, _ := LastFailure(c); f.Error != "GET <url> 404 for <value>" {
		t.Fatalf("recorded %q", f.Error)
	}
}

func TestScrubTokenPrefixesNeedSeparatorAndQueryKeepsShape(t *testing.T) {
	out := Scrub("keys sk_live_51Habcdefghijkl sk-proj-abcdefghijklmnop ghp_abcdefghijklmnopqrstuvwxyz rk_test_abcdefghij", allowed)
	if strings.Count(out, "<token>") != 4 {
		t.Fatalf("tokens not all removed: %s", out)
	}
	if got := Scrub("query index=cube-latency&limit=20&service=x", allowed); got != "query index=<name>&limit=20&service=x" {
		t.Fatalf("query: %s", got)
	}
}

func TestScrubMultiWordNames(t *testing.T) {
	for in, want := range map[string]string{
		"ran it on project Zorblax Rollout":                "ran it on project <name>",
		"customer Acme Corp Holdings, team Blue Ops.":      "customer <name>, team <name>.",
		"dashboard Payments Overview Not Found":            "dashboard <name> Not Found",
		"project Globex not found in workspace Initech HQ": "project <name> not found in workspace <name>",
	} {
		if got := Scrub(in, allowed); got != want {
			t.Errorf("Scrub(%q)\n got  %q\n want %q", in, got, want)
		}
	}
}
