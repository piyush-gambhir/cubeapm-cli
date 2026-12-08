// Package report lets users and coding agents report CLI bugs as GitHub
// issues. Everything that leaves the machine is scrubbed first: the failed
// command keeps only its words and flag names, and error text loses tokens,
// emails, URLs, hosts, IPs, ids, issue keys and quoted text. Reports are
// limited per day so an agent in a loop cannot flood the tracker.
//
// NO_BUG_REPORTS=1 (every CLI that uses this package) or <APP>_NO_BUG_REPORTS=1
// (one CLI) turns reporting off: nothing is recorded and nothing is filed.
//
// The package has no dependencies on the rest of the CLI so it can be copied
// between the sibling CLIs unchanged; Config carries everything app-specific.
package report

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"sort"
	"strings"
	"time"
)

// Config describes the CLI that is reporting.
type Config struct {
	App          string   // binary name, e.g. "linear"
	Repo         string   // GitHub owner/name that receives reports
	Dir          string   // private directory for the last failure and the rate limit
	Version      string   // CLI version
	Commit       string   // build commit
	Auth         string   // auth method in use (e.g. "oauth2", "api_key"), never a credential
	AllowedHosts []string // public hosts safe to keep in reports, e.g. the vendor API host
	Values       []string // values typed on the failed command line; removed from its error (see MaskArgsValues)
}

// Disabled reports whether bug reporting is turned off, and by which variable.
func Disabled(app string) (bool, string) {
	appVar := strings.ToUpper(regexp.MustCompile(`[^A-Za-z0-9]+`).ReplaceAllString(app, "_")) + "_NO_BUG_REPORTS"
	for _, name := range []string{appVar, "NO_BUG_REPORTS"} {
		switch strings.ToLower(strings.TrimSpace(os.Getenv(name))) {
		case "", "0", "false", "no", "off":
		default:
			return true, name
		}
	}
	return false, ""
}

// Label marks issues filed through this package.
const Label = "agent-report"

// DailyLimit is how many reports one machine may file per 24 hours.
const DailyLimit = 5

const maxErrorLen = 3000

// Failure is the last failed command, already scrubbed when it is saved.
type Failure struct {
	At      string `json:"at"`
	Command string `json:"command"`
	Error   string `json:"error"`
	Version string `json:"version"`
}

func failurePath(c Config) string { return filepath.Join(c.Dir, "last-failure.json") }
func historyPath(c Config) string { return filepath.Join(c.Dir, "reports.json") }

// RecordFailure saves a scrubbed record of a failed command so that
// `report-bug --last` can attach it. command must already be masked
// (see MaskArgs). Errors are ignored: this must never break the CLI.
func RecordFailure(c Config, command string, err error) {
	if err == nil || c.Dir == "" {
		return
	}
	if off, _ := Disabled(c.App); off {
		return
	}
	f := Failure{
		At:      time.Now().UTC().Format(time.RFC3339),
		Command: command,
		Error:   truncate(ScrubValues(Scrub(err.Error(), c.AllowedHosts), c.Values), maxErrorLen),
		Version: c.Version,
	}
	data, jerr := json.MarshalIndent(f, "", "  ")
	if jerr != nil || os.MkdirAll(c.Dir, 0o700) != nil {
		return
	}
	_ = os.WriteFile(failurePath(c), data, 0o600)
}

// LastFailure returns the most recently recorded failure.
func LastFailure(c Config) (*Failure, error) {
	data, err := os.ReadFile(failurePath(c))
	if errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("no failed %s command has been recorded yet", c.App)
	}
	if err != nil {
		return nil, err
	}
	var f Failure
	if err := json.Unmarshal(data, &f); err != nil {
		return nil, fmt.Errorf("reading the last failure: %w", err)
	}
	return &f, nil
}

// MaskArgs turns a command line into one that is safe to publish: command
// words and flag names stay, every value becomes <value>. isCommand reports
// whether a positional word is part of the command path (e.g. "issue",
// "create"); takesValue reports whether a flag (without dashes) consumes the
// next argument.
func MaskArgs(app string, args []string, isCommand func(word string, depth int) bool, takesValue func(flag string) bool) string {
	masked, _ := MaskArgsValues(app, args, isCommand, takesValue)
	return masked
}

// MaskArgsValues is MaskArgs that also returns the values it masked, so they
// can be removed from the error text too (Config.Values): servers often echo
// back the names and ids they were given.
func MaskArgsValues(app string, args []string, isCommand func(word string, depth int) bool, takesValue func(flag string) bool) (string, []string) {
	out := []string{app}
	var values []string
	depth, skipNext := 0, false
	inCommand := true
	for _, a := range args {
		switch {
		case skipNext:
			out = append(out, "<value>")
			values = append(values, a)
			skipNext = false
		case a == "--":
			out = append(out, "--")
			inCommand = false
		case strings.HasPrefix(a, "-") && len(a) > 1:
			name, _, hasValue := strings.Cut(strings.TrimLeft(a, "-"), "=")
			prefix := a[:len(a)-len(strings.TrimLeft(a, "-"))]
			if !reFlagName.MatchString(name) {
				out = append(out, "<value>")
				values = append(values, a)
				continue
			}
			if hasValue {
				out = append(out, prefix+name+"=<value>")
				values = append(values, a[strings.Index(a, "=")+1:])
			} else {
				out = append(out, prefix+name)
				skipNext = takesValue(name)
			}
		case inCommand && isCommand(a, depth):
			out = append(out, a)
			depth++
		default:
			inCommand = false
			out = append(out, "<value>")
			values = append(values, a)
		}
	}
	return strings.Join(out, " "), values
}

// ScrubValues replaces the given values in s, and their parts when a value is
// a path or list (a/b, a,b, a:b, "a b"), as whole words, ignoring case.
// Placeholders such as <url> are left alone. Parts shorter than 3 characters,
// plain numbers (Scrub handles long ones) and format words such as json or
// true are kept, since they are never private and keep errors readable.
func ScrubValues(s string, values []string) string {
	seen := map[string]bool{}
	var parts []string
	add := func(p string) {
		p = strings.TrimSpace(p)
		k := strings.ToLower(p)
		if len(p) < 3 || seen[k] || plainValues[k] || strings.Trim(p, "0123456789.") == "" {
			return
		}
		seen[k] = true
		parts = append(parts, regexp.QuoteMeta(p))
	}
	for _, v := range values {
		add(v)
		for _, p := range strings.FieldsFunc(v, func(r rune) bool { return strings.ContainsRune("/,:;= \t|", r) }) {
			add(p)
		}
	}
	if len(parts) == 0 {
		return s
	}
	// longest first, so "acme-prod/api" wins over "acme-prod"
	sort.SliceStable(parts, func(i, j int) bool { return len(parts[i]) > len(parts[j]) })
	re := regexp.MustCompile(`(?i)` + strings.Join(parts, "|"))
	protected := rePlaceholder.FindAllStringIndex(s, -1)
	isWord := func(b byte) bool { return b == '_' || b >= '0' && b <= '9' || b|0x20 >= 'a' && b|0x20 <= 'z' }
	var b strings.Builder
	last := 0
	for _, m := range re.FindAllStringIndex(s, -1) {
		if m[0] > 0 && isWord(s[m[0]-1]) && isWord(s[m[0]]) || m[1] < len(s) && isWord(s[m[1]]) && isWord(s[m[1]-1]) {
			continue // part of a longer word
		}
		inside := false
		for _, p := range protected {
			if m[0] < p[1] && m[1] > p[0] {
				inside = true
				break
			}
		}
		if inside {
			continue
		}
		b.WriteString(s[last:m[0]])
		b.WriteString("<value>")
		last = m[1]
	}
	b.WriteString(s[last:])
	return b.String()
}

// plainValues are flag values that say nothing about the user.
var plainValues = map[string]bool{"json": true, "yaml": true, "yml": true, "table": true, "text": true, "csv": true,
	"tsv": true, "wide": true, "raw": true, "true": true, "false": true, "yes": true, "asc": true, "desc": true,
	"all": true, "none": true, "any": true, "open": true, "closed": true, "default": true}

var (
	reTokenPrefixed = regexp.MustCompile(`\b(?:lin_(?:api|oauth)_|gh[pousr]_|github_pat_|glpat-|xox[abprs]-|(?:sk|pk|rk)[-_]|AKIA|ASIA|AIza|ya29\.)[-_.A-Za-z0-9]{8,}`)
	reJWT           = regexp.MustCompile(`\beyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}`)
	reBearer        = regexp.MustCompile(`(?i)\b(bearer|basic|token)\s+[A-Za-z0-9._~+/=-]{8,}`)
	reKeyValue      = regexp.MustCompile(`(?i)\b(api[_-]?key|access[_-]?token|refresh[_-]?token|token|secret|password|passwd|authorization|cookie|session)(["']?\s*[:=]\s*["']?)[^\s"',;&]+`)
	reURL           = regexp.MustCompile(`(?i)\b[a-z][a-z0-9+.-]*://[^\s"'<>()\[\]{}]+`)
	reEmail         = regexp.MustCompile(`(?i)\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b`)
	reIPv4          = regexp.MustCompile(`\b(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?\b`)
	reIPv6          = regexp.MustCompile(`(?i)\b(?:[0-9a-f]{1,4}:){3,7}[0-9a-f]{1,4}\b`)
	reUUID          = regexp.MustCompile(`(?i)\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b`)
	reLongHex       = regexp.MustCompile(`(?i)\b[0-9a-f]{12,}\b`)
	reLongOpaque    = regexp.MustCompile(`\b[A-Za-z0-9_+=-]{32,}\b`)
	reNumberish     = regexp.MustCompile(`\+?\b\d[\d ().-]{3,}\d`)
	reDate          = regexp.MustCompile(`\d{4}-\d{2}-\d{2}`)
	reShortID       = regexp.MustCompile(`\b[A-Za-z0-9]{8,}\b`)
	reBracketed     = regexp.MustCompile(`\[([^\[\]\s]*[-.@/][^\[\]\s]*)\]`)
	reNamed         = regexp.MustCompile(`(?i)\b(named|called|project|workspace|organization|org|team|customer|company|client|tenant|index|indices|alias|dashboard|folder|job|pipeline|board|space|property|site|bucket|database|schema|table|collection|repo|repository|namespace|cluster|service|app|application|channel|user|account|profile)(\s+|:\s+|=)([^\s,;()\[\]{}"'<>&?#]+)`)
	reUnicodeWord   = regexp.MustCompile(`[\p{L}\p{M}\p{N}]+`)
	reHexAddr       = regexp.MustCompile(`^0x[0-9a-f]+$`)
	reActionName    = regexp.MustCompile(`^\[[a-z_]+(?::[a-z_*]+(?:/[a-z_*]+)*)+\]$`)
	reNameTail      = regexp.MustCompile(`<name>(?:[ \t]+[A-Z][A-Za-z0-9&'._-]*)+[.,:;!?]?`)
	reNonSpace      = regexp.MustCompile(`\S+`)
	rePlaceholder   = regexp.MustCompile(`<[A-Za-z][A-Za-z-]*>`)
	reFlagName      = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9-]*$`)
	reIssueKey      = regexp.MustCompile(`\b[A-Z][A-Z0-9]{1,9}-\d+\b`)
	// reHost matches dotted names ending in a country code (any two letters) or a common generic
	// TLD. Single-dot names ending in a file extension (root.go, README.md) are kept; see Scrub.
	reHost = regexp.MustCompile(`(?i)\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2}|com|net|org|info|biz|edu|gov|mil|int|app|dev|cloud|tech|xyz|online|site|store|shop|live|news|page|email|digital|solutions|systems|services|network|agency|group|company|world|global|health|finance|bank|media|studio|design|zone|space|host|website|inc|ltd|llc|pro|today|work|works|run|build|codes|software|tools|team|center|life|club|one|top|art|blog|link|click|ventures|capital|consulting|ninja|rocks|internal|local|localdomain|localhost|lan|corp|home|svc|cluster|invalid|test|example|onion|arpa)\b`)
	// reDeepName matches any name with two or more dots ending in letters (shop.acme.whatever):
	// hosts under a TLD the list above lacks. File-like names (a.b.yaml) are kept; see Scrub.
	reDeepName = regexp.MustCompile(`(?i)\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?){1,}\.[a-z]{2,24}\b`)
	// fileExt are two-letter suffixes that are far more often file extensions or field names than domains.
	fileExt = map[string]bool{"go": true, "md": true, "sh": true, "py": true, "js": true, "ts": true, "rs": true,
		"rb": true, "pl": true, "cs": true, "hs": true, "ml": true, "mk": true, "so": true, "db": true, "gz": true, "xz": true,
		"id": true} // field paths such as issue.id
	// fileSuffixes are longer file extensions, kept on names such as app.config.yaml.
	fileSuffixes = map[string]bool{"yaml": true, "yml": true, "json": true, "toml": true, "txt": true, "log": true,
		"lock": true, "mod": true, "sum": true, "html": true, "css": true, "tsx": true, "jsx": true, "mjs": true,
		"exe": true, "tar": true, "zip": true, "pem": true, "crt": true, "key": true, "csv": true, "xml": true, "env": true}
	reHomePath     = regexp.MustCompile(`(?i)(/Users/|/home/|[A-Z]:\\Users\\)[^/\\\s"']+`)
	reDoubleQuoted = regexp.MustCompile(`"([^"\n]{1,200})"(\s*:)?`)
	reJSONKey      = regexp.MustCompile(`^[A-Za-z_][A-Za-z0-9_.-]{0,40}$`)
	reSingleQuoted = regexp.MustCompile(`'[^'\n]{1,200}'`)
	reBacktick     = regexp.MustCompile("`[^`\n]{1,200}`")
)

// Scrub removes anything that could identify a person, organization, system
// or credential from text. allowedHosts (e.g. the vendor's public API host)
// are kept so reports stay useful.
func Scrub(s string, allowedHosts []string) string {
	keep := func(host string) bool {
		host = strings.ToLower(host)
		for _, h := range allowedHosts {
			h = strings.ToLower(h)
			if host == h || strings.HasSuffix(host, "."+h) {
				return true
			}
		}
		return false
	}
	s = reHomePath.ReplaceAllString(s, "${1}<user>")
	s = reJWT.ReplaceAllString(s, "<token>")
	s = reTokenPrefixed.ReplaceAllString(s, "<token>")
	s = reBearer.ReplaceAllString(s, "$1 <token>")
	s = reKeyValue.ReplaceAllString(s, "$1$2<redacted>")
	s = reURL.ReplaceAllStringFunc(s, func(u string) string {
		if p, err := url.Parse(u); err == nil && keep(p.Hostname()) {
			return p.Scheme + "://" + p.Host + "/<path>"
		}
		return "<url>"
	})
	s = reEmail.ReplaceAllString(s, "<email>")
	s = reUUID.ReplaceAllString(s, "<id>")
	s = reIPv4.ReplaceAllString(s, "<ip>")
	s = reIPv6.ReplaceAllString(s, "<ip>")
	s = reHost.ReplaceAllStringFunc(s, func(h string) string {
		if keep(h) {
			return h
		}
		if parts := strings.Split(strings.ToLower(h), "."); len(parts) == 2 && fileExt[parts[1]] {
			return h // a file name such as root.go
		}
		return "<host>"
	})
	s = reDeepName.ReplaceAllStringFunc(s, func(h string) string {
		ext := strings.ToLower(h[strings.LastIndex(h, ".")+1:])
		if keep(h) || fileExt[ext] || fileSuffixes[ext] {
			return h
		}
		return "<host>"
	})
	s = reNumberish.ReplaceAllStringFunc(s, func(n string) string {
		// phone numbers and numeric ids of 6 or more digits; dates stay
		if reDate.MatchString(n) {
			return n
		}
		digits := 0
		for _, r := range n {
			if r >= '0' && r <= '9' {
				digits++
			}
		}
		if digits >= 6 {
			return "<number>"
		}
		return n
	})
	s = reIssueKey.ReplaceAllString(s, "<KEY-n>")
	s = reLongHex.ReplaceAllString(s, "<hex>")
	s = reLongOpaque.ReplaceAllStringFunc(s, func(w string) string {
		// opaque secrets mix letters and digits; long plain words do not
		if strings.ContainsAny(w, "0123456789") && strings.IndexFunc(w, func(r rune) bool { return r >= 'A' && r <= 'z' }) >= 0 {
			return "<redacted>"
		}
		return w
	})
	s = reShortID.ReplaceAllStringFunc(s, func(w string) string {
		// ids such as a1B2c3D4e5: letters mixed with at least two digits; memory
		// addresses in stack traces (0x140001a2c08) stay
		if reHexAddr.MatchString(w) {
			return w
		}
		digits := strings.Count(w, "0") + strings.Count(w, "1") + strings.Count(w, "2") + strings.Count(w, "3") +
			strings.Count(w, "4") + strings.Count(w, "5") + strings.Count(w, "6") + strings.Count(w, "7") +
			strings.Count(w, "8") + strings.Count(w, "9")
		if digits >= 2 && digits < len(w) {
			return "<id>"
		}
		return w
	})
	s = reBracketed.ReplaceAllStringFunc(s, func(b string) string {
		if reActionName.MatchString(b) {
			return b // a permission or action name such as [indices:admin/get]
		}
		return "[<text>]"
	})
	s = reNamed.ReplaceAllStringFunc(s, func(m string) string {
		// a name after a word such as "project" or "index": keep plain lowercase words
		// ("user not found"), replace anything that looks like a name or slug
		sub := reNamed.FindStringSubmatch(m)
		name := strings.TrimRight(sub[3], ".:!?") // "site configured." ends a sentence
		if strings.HasPrefix(name, "<") || !looksLikeName(name) {
			return m
		}
		return sub[1] + sub[2] + "<name>" + sub[3][len(name):]
	})
	// a name of several capitalized words ("project Zorblax Rollout"): drop the
	// following capitalized words too, up to the first ordinary one ("Not")
	s = reNameTail.ReplaceAllStringFunc(s, func(m string) string {
		tail := m[len("<name>"):]
		end := 0 // how much of tail is part of the name
		for _, loc := range reNonSpace.FindAllStringIndex(tail, -1) {
			word := strings.TrimRight(tail[loc[0]:loc[1]], ".,:;!?")
			if word == "" || word[0] < 'A' || word[0] > 'Z' || commonWords[strings.ToLower(word)] {
				break
			}
			end = loc[0] + len(word)
		}
		return "<name>" + tail[end:]
	})
	s = reUnicodeWord.ReplaceAllStringFunc(s, func(w string) string {
		for _, r := range w {
			if r > 127 {
				return "<text>" // non-English words in an error are almost always data
			}
		}
		return w
	})
	s = reDoubleQuoted.ReplaceAllStringFunc(s, func(q string) string {
		// JSON object keys such as "message": say where a value was, never what it was
		if m := reDoubleQuoted.FindStringSubmatch(q); m[2] != "" && reJSONKey.MatchString(m[1]) {
			return q
		}
		if strings.HasSuffix(strings.TrimSpace(q), ":") {
			return `"<text>":`
		}
		return `"<text>"`
	})
	s = reSingleQuoted.ReplaceAllString(s, `'<text>'`)
	s = reBacktick.ReplaceAllString(s, "`<text>`")
	return s
}

// looksLikeName reports whether a word after "project", "index" and the like is
// a name: capitalized, or a slug with digits, dashes, dots, underscores or slashes.
func looksLikeName(w string) bool {
	if commonWords[strings.ToLower(w)] || !strings.ContainsAny(strings.ToLower(w), "abcdefghijklmnopqrstuvwxyz0123456789") {
		return false
	}
	if w[0] >= 'A' && w[0] <= 'Z' {
		return true
	}
	return strings.ContainsAny(w, "0123456789-_./")
}

var commonWords = map[string]bool{"not": true, "is": true, "was": true, "has": true, "had": true, "does": true, "did": true,
	"already": true, "with": true, "for": true, "in": true, "of": true, "the": true, "a": true, "an": true, "to": true,
	"from": true, "and": true, "or": true, "must": true, "cannot": true, "can": true, "could": true, "should": true,
	"required": true, "found": true, "exists": true, "missing": true, "id": true, "ids": true, "key": true, "name": true,
	"none": true, "null": true, "nil": true, "true": true, "false": true, "error": true, "errors": true, "settings": true,
	"unavailable": true, "default": true, "account": true, "accounts": true, "exception": true, "failed": true,
	"denied": true, "forbidden": true, "unauthorized": true, "permission": true, "permissions": true, "access": true,
	"limit": true, "quota": true, "member": true, "members": true, "admin": true, "owner": true, "level": true,
	"scope": true, "scopes": true, "token": true, "credentials": true, "timeout": true, "list": true, "is_required": true,
	"by": true, "on": true, "at": true, "as": true, "if": true, "no": true, "you": true, "your": true, "this": true, "that": true}

// Report is what gets filed.
type Report struct {
	Title       string
	Description string
	Failure     *Failure
}

// Title returns the issue title.
func (r Report) title(c Config) string {
	return truncate("["+c.App+"] "+strings.TrimSpace(Scrub(r.Title, c.AllowedHosts)), 120)
}

// Body renders the issue body in Markdown.
func (r Report) body(c Config) string {
	var b strings.Builder
	fmt.Fprintf(&b, "Reported automatically with `%s report-bug` (usually by a coding agent).\n\n", c.App)
	if d := strings.TrimSpace(Scrub(r.Description, c.AllowedHosts)); d != "" {
		fmt.Fprintf(&b, "### What happened\n\n%s\n\n", truncate(d, 2000))
	}
	if f := r.Failure; f != nil {
		fmt.Fprintf(&b, "### Failed command\n\n```\n%s\n```\n\n", f.Command)
		fmt.Fprintf(&b, "### Error\n\n```\n%s\n```\n\n", f.Error)
	}
	fmt.Fprintf(&b, "### Environment\n\n- %s %s", c.App, c.Version)
	if c.Commit != "" && c.Commit != "unknown" {
		fmt.Fprintf(&b, " (commit %s)", shortCommit(c.Commit))
	}
	fmt.Fprintf(&b, "\n- %s/%s, %s\n", runtime.GOOS, runtime.GOARCH, runtime.Version())
	if c.Auth != "" {
		fmt.Fprintf(&b, "- auth: %s\n", c.Auth)
	}
	if f := r.Failure; f != nil && f.At != "" {
		fmt.Fprintf(&b, "- failed at: %s\n", f.At)
	}
	b.WriteString("\n<sub>Values, ids, emails, hosts and tokens were removed before filing.</sub>\n")
	return b.String()
}

// Preview returns the title and body that would be filed.
func Preview(c Config, r Report) (title, body string) { return r.title(c), r.body(c) }

// Result says what Submit did.
type Result struct {
	Action string `json:"action"` // created, commented, or link
	URL    string `json:"url"`
	Title  string `json:"title"`
}

// Submit files the report: through the GitHub CLI when it is installed and
// signed in (commenting on an open report with the same title instead of
// opening a duplicate), else it returns a prefilled new-issue link.
func Submit(c Config, r Report) (*Result, error) {
	if off, by := Disabled(c.App); off {
		return nil, fmt.Errorf("bug reports are turned off (%s is set); nothing was filed", by)
	}
	if strings.TrimSpace(r.Title) == "" {
		return nil, fmt.Errorf("a title is required (-t): one line saying what broke")
	}
	if err := checkLimit(c); err != nil {
		return nil, err
	}
	title, body := Preview(c, r)
	res, err := submitWithGH(c, title, body)
	if err != nil {
		res = &Result{Action: "link", URL: newIssueURL(c, title, body), Title: title}
	}
	if res.Action != "link" {
		recordSubmission(c)
	}
	return res, nil
}

func ghCommand(args ...string) *exec.Cmd {
	cmd := exec.Command("gh", args...)
	cmd.Env = append(os.Environ(), "GH_PROMPT_DISABLED=1", "GH_NO_UPDATE_NOTIFIER=1")
	return cmd
}

func submitWithGH(c Config, title, body string) (*Result, error) {
	if _, err := exec.LookPath("gh"); err != nil {
		return nil, err
	}
	// an open report with the same title gets a comment, not a duplicate
	out, err := ghCommand("issue", "list", "-R", c.Repo, "--state", "open", "--search", title+" in:title",
		"--json", "number,title,url", "--limit", "20").Output()
	if err == nil {
		var issues []struct {
			Number int    `json:"number"`
			Title  string `json:"title"`
			URL    string `json:"url"`
		}
		if json.Unmarshal(out, &issues) == nil {
			for _, is := range issues {
				if strings.EqualFold(strings.TrimSpace(is.Title), title) {
					cmd := ghCommand("issue", "comment", fmt.Sprint(is.Number), "-R", c.Repo, "--body-file", "-")
					cmd.Stdin = strings.NewReader("Seen again.\n\n" + body)
					if cerr := cmd.Run(); cerr != nil {
						return nil, cerr
					}
					return &Result{Action: "commented", URL: is.URL, Title: title}, nil
				}
			}
		}
	}
	create := func(withLabel bool) ([]byte, error) {
		args := []string{"issue", "create", "-R", c.Repo, "--title", title, "--body-file", "-"}
		if withLabel {
			args = append(args, "--label", Label)
		}
		cmd := ghCommand(args...)
		cmd.Stdin = strings.NewReader(body)
		var stderr bytes.Buffer
		cmd.Stderr = &stderr
		out, err := cmd.Output()
		if err != nil {
			return nil, fmt.Errorf("%w: %s", err, strings.TrimSpace(stderr.String()))
		}
		return out, nil
	}
	out, err = create(true)
	if err != nil && strings.Contains(strings.ToLower(err.Error()), "label") {
		out, err = create(false) // the repo has no agent-report label
	}
	if err != nil {
		return nil, err
	}
	return &Result{Action: "created", URL: strings.TrimSpace(string(out)), Title: title}, nil
}

func newIssueURL(c Config, title, body string) string {
	const maxBody = 6000 // keep the link under browser URL limits
	q := url.Values{}
	q.Set("title", title)
	q.Set("labels", Label)
	q.Set("body", truncate(body, maxBody))
	return "https://github.com/" + c.Repo + "/issues/new?" + q.Encode()
}

func loadHistory(c Config) []int64 {
	data, err := os.ReadFile(historyPath(c))
	if err != nil {
		return nil
	}
	var at []int64
	_ = json.Unmarshal(data, &at)
	cutoff := time.Now().Add(-24 * time.Hour).Unix()
	kept := at[:0]
	for _, t := range at {
		if t >= cutoff {
			kept = append(kept, t)
		}
	}
	return kept
}

func checkLimit(c Config) error {
	if n := len(loadHistory(c)); n >= DailyLimit {
		return fmt.Errorf("already filed %d reports in the last 24 hours (limit %d); file more by hand at https://github.com/%s/issues", n, DailyLimit, c.Repo)
	}
	return nil
}

func recordSubmission(c Config) {
	at := append(loadHistory(c), time.Now().Unix())
	if data, err := json.Marshal(at); err == nil && os.MkdirAll(c.Dir, 0o700) == nil {
		_ = os.WriteFile(historyPath(c), data, 0o600)
	}
}

func truncate(s string, n int) string {
	if len(s) <= n {
		return s
	}
	return s[:n] + "\n…(truncated)"
}

func shortCommit(s string) string {
	if len(s) > 7 {
		return s[:7]
	}
	return s
}
