# Security policy

Report vulnerabilities privately through GitHub's "Report a vulnerability"
([Security tab](https://github.com/piyush-gambhir/cubeapm-cli/security/advisories/new)) rather than a
public issue. You'll get a reply within a week.

## How the CLI handles credentials

- Profiles live in `~/.config/cubeapm-cli/config.yaml` (`$XDG_CONFIG_HOME/cubeapm-cli/` when set),
  mode `0600` in a `0700` directory, written atomically under a file lock.
- With email/password (Ory Kratos) auth, the profile stores the email, the password (so an expired
  session can be renewed without a prompt) and the session cookie. To keep the password off disk, set
  `CUBEAPM_EMAIL` and `CUBEAPM_PASSWORD` in the environment instead of saving them with `cubeapm login`.
- `cubeapm config view` masks the password and session cookie. `--verbose` redacts `Authorization`,
  `Cookie` and `Set-Cookie` headers.
- A server address without a scheme is contacted over plain `http://`. Use `https://...` for servers
  reached over an untrusted network.
- `cubeapm update` verifies the SHA-256 checksum of the downloaded release before installing it.
- `cubeapm report-bug` files only the command's words and flag names (every value is replaced) and
  removes the typed values, tokens, emails, URLs, hosts, IPs, ids, names and quoted text from error text
  before filing. Reports are public GitHub issues. `NO_BUG_REPORTS=1` or `CUBEAPM_NO_BUG_REPORTS=1` turns
  reporting off: nothing is recorded and nothing is filed.
