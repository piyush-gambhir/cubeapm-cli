---
name: cubeapm
description: "Guide for querying CubeAPM (self-hosted APM/observability) from the terminal with the `cubeapm` CLI. Use whenever the user mentions CubeAPM, distributed traces or spans, a trace ID (32-char hex), trace waterfalls, slow or failing endpoints, service lists or dependency maps, who is calling a host, PromQL / Prometheus metrics (error rate, p99 latency, label values, series), VictoriaLogs / LogsQL log search, log volume or stats, log retention, pushing metrics or logs to CubeAPM, or deleting logs; or wants to investigate an incident, error spike or latency regression across traces, metrics and logs."
---

# CubeAPM CLI: agent guide

The `cubeapm` binary talks to a self-hosted CubeAPM server: traces (Jaeger-compatible), metrics
(PromQL) and logs (LogsQL). Pass `-o json` whenever you need to read the result; messages go to
stderr, data to stdout.

## Setup check

```bash
cubeapm config view                  # server, ports, active profile (password/cookie masked)
cubeapm traces services -o json      # proves the server is reachable and the login works
```

Not configured? Ask the user to run `cubeapm login` (interactive: server, auth, ports). In CI or
agents, set `CUBEAPM_SERVER` and, for email/password (Kratos) auth, `CUBEAPM_EMAIL` and
`CUBEAPM_PASSWORD`. Never print or echo credentials, and prefer env vars over `--password`.

Several servers: each is a profile (`cubeapm config profiles list`). Use `--profile <name>` for one
command; don't run `cubeapm config profiles use` unless asked.

Ports: query 3140 (reads), ingest 3130 (`ingest`), admin 3199 (`logs delete`). Override with
`--query-port`/`--ingest-port`/`--admin-port` or `CUBEAPM_QUERY_PORT` etc. if a connection is refused.

## Safety

- Pass `--read-only` (or `CUBEAPM_READ_ONLY=true`) when only reading. It blocks `ingest`,
  `logs delete run`/`stop`, `config set`, `config profiles use`/`delete` and `update`, and a
  profile's `read_only: true` cannot be turned off by flags or env.
- `cubeapm logs delete run <filter>` is irreversible and does not ask for confirmation. Always ask
  the user first, and preview the same filter with `logs query` over a wide window (`--last 365d`).
- `--no-input` never prompts (`login` fails instead; `update` needs `--yes`).
- Unsure whether a command writes? `cubeapm commands resolve -- <args>` reports its `effect`
  (`read`, `remote_write`, `local_write`) without running it.

## Time ranges

`--last 1h|30m|2d`, or `--from`/`--to` (RFC3339, Unix seconds, or relative `-2h`). No flag = last
hour; `--last` wins over `--from`/`--to`. `metrics query` takes `--time`; `logs status` takes
`--lookback <days>`.

## Traces

```bash
cubeapm traces services -o json                       # services reporting traces
cubeapm traces services --env PROD --last 24h -o json  # one environment (metrics-derived)
cubeapm traces search --service api-gateway --env PROD --status error --last 1h -o json
cubeapm traces search --service payments --env PROD --min-duration 500ms --limit 50 -o json
cubeapm traces search --service api-gateway --env PROD --query "GET /api/users" --tags "http.status_code=500" -o json
cubeapm traces get <trace-id> -o json                  # full spans; add --last 7d for older traces
cubeapm traces operations api-gateway -o json
cubeapm traces dependencies --last 24h -o json
cubeapm traces callers --host api.example.com --last 1h --topk 20 -o json
```

- Trace IDs are 32-char hex strings from `traces search` (`TRACE_ID`).
- `--env` values are sent as-is and are usually UPPER-CASE (`PROD`, `UAT`); most deployments need
  both `--service` and `--env` on `traces search`.
- `--span-kind` defaults to `server`; `--index` defaults to `cube:latency` (`cube:error` exists).
- `operations` and `dependencies` are missing on some deployments ("unsupported path"): use
  `traces search` and read the `OPERATION` column instead.

## Metrics (PromQL)

PromQL is a positional argument; wrap it in single quotes.

```bash
cubeapm metrics query 'sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))' -o json
cubeapm metrics query-range 'histogram_quantile(0.99, sum by (le) (rate(http_duration_seconds_bucket[5m])))' --last 6h --step 5m -o json
cubeapm metrics label-values __name__ --like http -o json        # discover metric names
cubeapm metrics label-values service --match '{env="PROD"}' -o json
cubeapm metrics labels --last 24h -o json
cubeapm metrics series --match 'http_requests_total' --limit 50 -o json
```

Without `--step`, the step is the range / 250 (minimum 1s). Some metrics label the environment
`env`, others `cube.environment`.

## Logs (LogsQL)

```bash
cubeapm logs query 'error' --service api-gateway --level error --last 30m --limit 200 -o json
cubeapm logs query 'timeout' --stream '{host="web-1"}' --last 2h -o json
cubeapm logs stats 'level:error | stats by (service) count() as c' --last 24h -o json
cubeapm logs hits --query 'error' --last 24h --step 1h -o json   # volume over time
cubeapm logs field-names --query 'level:error' --last 1h -o json
cubeapm logs field-values service --last 1h -o json
cubeapm logs streams --last 1h -o json
cubeapm logs status --lookback 30 -o json                        # retention probe
```

- `--service`, `--level` and `--stream` prepend `service:`, `level:` and `_stream:` filters.
- `logs stats` needs a `| stats` pipe. `service:api` is a word match; `service:="api"` is exact.
- With no results, `logs hits`, `logs stats` and `logs delete list` print a message, not `[]`.

## Writes

```bash
cubeapm ingest metrics --format prometheus --file metrics.txt     # also otlp, remote-write
cat logs.jsonl | cubeapm ingest logs --format jsonline            # also otlp, loki, elastic
cubeapm logs delete list -o json
cubeapm logs delete stop <task-id> --if-exists
```

## Output shapes

Table-backed commands emit arrays of objects keyed by the table headers (`TRACE_ID`, `SERVICE`,
`OPERATION`...). `metrics query`/`query-range` return the raw Prometheus response, `traces get` the
full trace, and `logs query` one object per entry (`_time`, `_stream`, `_msg`, other fields).

## When the CLI itself breaks

If a `cubeapm` command crashes, returns wrong or missing data, gives an error that doesn't say what
to do, or a feature you need is missing, report it right away (no need to ask):

```bash
cubeapm report-bug -t "<one line: what broke>" -d "<what you ran, expected, and got>"
```

The last failed command and its error are attached and scrubbed automatically (values you typed, ids,
names, numbers, emails, hosts, tokens removed); it prints the issue URL. It needs no login and works under
`--read-only`. Reports are **public**: describe the behavior, never the data. No server, service,
environment or people names, no query text and no ids in the title or description. Don't report
connection, login or permission problems, your own invalid PromQL/LogsQL, or CubeAPM server errors (HTTP
5xx). If it says bug reports are turned off (`NO_BUG_REPORTS` or `CUBEAPM_NO_BUG_REPORTS`), don't report
and don't work around it.

## Errors

Exit code 1. With `-o json`, stderr is `{"error": "..."}` (HTTP errors read `API error (HTTP N): ...`). 401 means the session
or credentials are wrong: ask the user to run `cubeapm login`. Connection refused usually means a
wrong port. An empty trace search usually means the window is too narrow or `--env` is wrong.

Full reference: `cubeapm/references/commands.md`, or `cubeapm <command> --help`.
