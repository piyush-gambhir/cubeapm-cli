# CubeAPM CLI

A command-line interface for querying traces, metrics, and logs from [CubeAPM](https://cubeapm.com). Supports Jaeger-compatible traces, Prometheus-compatible metrics (PromQL), and VictoriaLogs-compatible logs (LogsQL).

Designed to be used both interactively and programmatically by scripts and coding agents (LLMs).

`cubeapm commands resolve -- <arguments>` uses the real command parser offline and always returns JSON describing the command, effect, flags, and positional arguments without running it.

[![Go Version](https://img.shields.io/github/go-mod/go-version/piyush-gambhir/cubeapm-cli)](https://go.dev/)
[![Release](https://img.shields.io/github/v/release/piyush-gambhir/cubeapm-cli)](https://github.com/piyush-gambhir/cubeapm-cli/releases)
[![License](https://img.shields.io/github/license/piyush-gambhir/cubeapm-cli)](LICENSE)
[![CI](https://github.com/piyush-gambhir/cubeapm-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/piyush-gambhir/cubeapm-cli/actions/workflows/ci.yml)

## Features

- Full API coverage, every CubeAPM API endpoint accessible from the command line
- Multiple output formats, table, JSON, YAML (`-o json`)
- Profile management, multiple instances with `--profile`
- Update notice in interactive terminals, `cubeapm update` to self-update with SHA-256 verification (macOS, Linux, and Windows)
- Agent-friendly, comprehensive help text, structured output for LLM coding agents
- Cross-platform, macOS and Linux (amd64 and arm64), Windows (amd64)

## Installation

### Install script (recommended, no Go required)

Downloads a prebuilt binary for your platform:

```bash
curl -sSfL https://raw.githubusercontent.com/piyush-gambhir/cubeapm-cli/main/install.sh | sh
```

Install a specific version or to a custom directory:

```bash
# Specific version
curl -sSfL https://raw.githubusercontent.com/piyush-gambhir/cubeapm-cli/main/install.sh | VERSION=0.2.7 sh

# Custom install directory
curl -sSfL https://raw.githubusercontent.com/piyush-gambhir/cubeapm-cli/main/install.sh | INSTALL_DIR=~/.local/bin sh
```

You can also download a prebuilt archive directly from the [releases page](https://github.com/piyush-gambhir/cubeapm-cli/releases).

### Build from source

Requires Go 1.27 or later; Go 1.27.4 is recommended.

```bash
git clone https://github.com/piyush-gambhir/cubeapm-cli.git
cd cubeapm-cli/cli-go
make install
```

`make install` writes the correctly named executable to `go env GOBIN`, or to
`$(go env GOPATH)/bin` when GOBIN is unset. Use `make install INSTALL_DIR=...`
to select a different directory.

## Quick Start

```bash
# Install
curl -sSfL https://raw.githubusercontent.com/piyush-gambhir/cubeapm-cli/main/install.sh | sh

# Authenticate
cubeapm login

# Start using
cubeapm traces services
cubeapm traces search --service api-gateway --last 1h -o json
```

## Authentication

### Interactive login

```bash
cubeapm login
```

This prompts for server address, authentication method (email/password or none), and port configuration. It tests the connection and saves the profile.

### Environment variables

```bash
export CUBEAPM_SERVER=cubeapm.example.com
export CUBEAPM_EMAIL=user@example.com
export CUBEAPM_PASSWORD=your-password

# Custom ports (these are the defaults)
export CUBEAPM_QUERY_PORT=3140
export CUBEAPM_INGEST_PORT=3130
export CUBEAPM_ADMIN_PORT=3199

# Turn off the update notice (NO_UPDATE_NOTIFIER=1 and CI also work)
export CUBEAPM_NO_UPDATE_NOTIFIER=1

# Turn off report-bug and the recording of failed commands (NO_BUG_REPORTS=1 also works)
export CUBEAPM_NO_BUG_REPORTS=1
```

### CLI flags (override everything)

```bash
cubeapm --server cubeapm.example.com --email user@example.com --password secret traces services
```

### Configuration priority

Settings are resolved in this order (highest priority first):

1. CLI flags (`--server`, `--email`, `--password`, `--query-port`, etc.)
2. Environment variables (`CUBEAPM_SERVER`, `CUBEAPM_EMAIL`, `CUBEAPM_PASSWORD`, etc.)
3. Profile configuration (`~/.config/cubeapm-cli/config.yaml`)

Read-only mode is the exception: it is only ever added, never removed. A profile's `read_only: true`, `CUBEAPM_READ_ONLY=true`, or `--read-only` turns it on, and neither `CUBEAPM_READ_ONLY=false` nor `--read-only=false` turns it off. It blocks every write command: `ingest metrics`/`logs`, `logs delete run`/`stop`, `config set`, `config profiles use`/`delete`, and `update` (`update --check` still runs). For the `config` write commands and `update`, the active profile's `read_only` applies even when `--profile` names another profile, because they change the active profile (or the binary).

## Time Ranges

These commands accept `--from`, `--to`, and `--last`: `traces search`, `get`, `services` (only with `--env`), `dependencies`, `callers` (only the end time is used; the rate window is `--window`); `metrics query-range`, `labels`, `label-values`, `series`; and `logs query`, `hits`, `stats`, `streams`, `field-names`, `field-values`. `metrics query` takes a single `--time`, and `logs status` takes `--lookback <days>`. `--last` wins over `--from`/`--to`.

```bash
# Relative duration from now (most common)
--last 1h                # last 1 hour
--last 30m               # last 30 minutes
--last 2d                # last 2 days
--last 1d12h             # last 1 day and 12 hours

# RFC3339 timestamps
--from 2024-01-15T10:00:00Z --to 2024-01-15T12:00:00Z

# Unix timestamps
--from 1705312800 --to 1705320000

# Relative from/to
--from -2h --to -1h      # between 2 hours ago and 1 hour ago

# Date only (midnight local time; timestamps without a zone are local too)
--from 2024-01-15

# Default: if no time flags, defaults to last 1 hour
```

## Output Formats

The `traces`, `metrics`, and `logs` read commands support three output formats via the `-o` / `--output` flag. Table-backed commands emit an array of objects keyed by the table headers (`TRACE_ID`, `SERVICE`, ...); `metrics query`/`query-range` return the raw Prometheus response; `logs query` streams one object per entry (YAML separates the entries with `---`). `update --check` also supports `-o json`/`yaml`. `-o` has no effect on `config view` (always YAML), `config get`, `config profiles list`, `version`, `login`, `update` without `--check`, `ingest`, `logs delete run`/`stop`, or `traces dependencies --dot`.

```bash
# Table format (default) - human-readable columns
cubeapm traces services

# JSON format - for scripting, piping to jq, or machine consumption
cubeapm traces services -o json

# YAML format - for configuration-style output
cubeapm traces services -o yaml
```

Set a default format:

```bash
cubeapm config set output json
```

## Quick Start

```bash
# 1. Configure connection
cubeapm login

# 2. Discover services
cubeapm traces services

# 3. Search traces
cubeapm traces search --service api-gateway --last 1h

# 4. View a specific trace
cubeapm traces get <trace-id>

# 5. Query metrics (PromQL)
cubeapm metrics query 'rate(http_requests_total[5m])'

# 6. Query logs (LogsQL)
cubeapm logs query 'service:api-gateway AND level:error' --last 30m
```

---

## Commands

### Global Flags

These flags apply to all commands:

| Flag | Short | Type | Default | Description |
|------|-------|------|---------|-------------|
| `--output` | `-o` | string | `table` | Output format: `table`, `json`, `yaml` |
| `--server` | | string | | Override CubeAPM server address |
| `--email` | | string | | Override login email |
| `--password` | | string | | Override login password |
| `--profile` | | string | | Use a specific connection profile |
| `--query-port` | | int | `3140` | Override query API port |
| `--ingest-port` | | int | `3130` | Override ingest API port |
| `--admin-port` | | int | `3199` | Override admin API port |
| `--no-color` | | bool | `false` | Disable colored output |
| `--verbose` | | bool | `false` | Enable verbose HTTP request logging |
| `--read-only` | | bool | `false` | Block every write command; `--read-only=false` cannot turn it off (see [Configuration priority](#configuration-priority)) |
| `--no-input` | | bool | `false` | Disable all interactive prompts (for CI/agent use) |
| `--quiet` | `-q` | bool | `false` | Suppress informational output |

---

### Traces

Query and inspect distributed traces via the Jaeger-compatible API.

#### `traces search`

Search for traces matching the given criteria.

```
cubeapm traces search [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--service` | string | | Filter by service name |
| `--env` | string | | Filter by environment; sent unchanged (case-sensitive), CubeAPM values are usually upper-case (`PROD`, `UAT`) |
| `--query` | string | | Filter by operation name |
| `--status` | string | | Filter by span status: `error`, `ok` |
| `--min-duration` | string | | Only traces at least this long (e.g., `500ms`, `1s`). On the native API the CLI checks the root span and, for server spans, fetches the slowest traces first |
| `--max-duration` | string | | Only traces at most this long (e.g., `5s`, `10s`). On the native API the CLI checks the root span of the `--limit` traces returned |
| `--tags` | string[] | | Filter by span tag key=value (repeatable) |
| `--span-kind` | string | `server` | Filter by span kind: `client`, `server`, `producer`, `consumer`, `internal` |
| `--index` | string | `cube:latency` | CubeAPM trace index to query (e.g., `cube:latency`, `cube:error`) |
| `--limit` | int | `20` | Maximum number of traces to return |
| `--from` | string | | Start time (RFC3339, Unix, or relative) |
| `--to` | string | | End time (RFC3339, Unix, or relative) |
| `--last` | string | | Relative duration from now (e.g., `1h`, `30m`) |

**Examples:**

```bash
# Search traces for a service in the last hour
cubeapm traces search --service api-gateway --last 1h

# Find slow traces (>500ms) with errors
cubeapm traces search --service payments --min-duration 500ms --status error

# Filter by operation name
cubeapm traces search --service api-gateway --query "GET /api/users" --last 1h

# Filter by span tags
cubeapm traces search --service api-gateway --tags "http.method=POST" --tags "http.status_code=500"

# Filter by environment and span kind
cubeapm traces search --service payments --env PROD --span-kind server

# Search with a custom time range
cubeapm traces search --service auth --from 2024-01-15T00:00:00Z --to 2024-01-15T12:00:00Z

# Return more results
cubeapm traces search --service api-gateway --limit 100

# Search the error index
cubeapm traces search --index cube:error --service payments --env PROD --last 30m

# Output as JSON
cubeapm traces search --service api-gateway -o json
```

#### `traces get`

Retrieve and display a specific trace by its trace ID.

```
cubeapm traces get <trace-id> [flags]
```

In table mode (default), renders a visual waterfall/tree view showing parent-child span relationships, service names, operations, durations, and status codes. In JSON/YAML mode, returns the full Jaeger-format trace data.

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--from` | string | | Start time of the lookup window |
| `--to` | string | | End time of the lookup window |
| `--last` | string | | Relative duration from now |

The lookup window is always sent; with no time flags it is the last 1 hour, so pass `--last` or `--from`/`--to` for older traces.

**Examples:**

```bash
# Get a trace (waterfall view)
cubeapm traces get abc123def456789

# Get a trace as JSON
cubeapm traces get abc123def456789 -o json

# Look up a trace older than the last hour
cubeapm traces get abc123def456789 --last 24h
```

#### `traces services`

List all services that have reported traces.

```
cubeapm traces services
```

Alias: `cubeapm traces svc`

**Examples:**

```bash
cubeapm traces services
cubeapm traces services -o json
```

#### `traces operations`

List all operations (endpoints/methods) for a service.

```
cubeapm traces operations <service> [flags]
```

Alias: `cubeapm traces ops`

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--span-kind` | string | | Filter by span kind: `client`, `server`, etc. |

**Examples:**

```bash
# List all operations for a service
cubeapm traces operations api-gateway

# List only server-side operations
cubeapm traces operations api-gateway --span-kind server

# Output as JSON
cubeapm traces operations api-gateway -o json
```

#### `traces dependencies`

Show the service dependency graph.

```
cubeapm traces dependencies [flags]
```

Alias: `cubeapm traces deps`

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--dot` | bool | `false` | Output in Graphviz DOT format |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
# Show dependencies for the last hour
cubeapm traces dependencies

# Show dependencies for the last 24 hours
cubeapm traces dependencies --last 24h

# Export as Graphviz DOT and render to PNG
cubeapm traces dependencies --last 24h --dot | dot -Tpng -o deps.png

# Output as JSON
cubeapm traces dependencies --last 24h -o json
```

#### `traces callers`

Rank the services making outbound HTTP calls to a host, by call rate.

```
cubeapm traces callers [flags]
```

Runs one instant PromQL query, `topk(<topk>, sum by (service) (rate(cube_apm_latency_count{group_name="HTTP <host>",span_kind="client"}[<window>])))`, at the end of the time range (`--to`, else now). The rate covers only `--window` before that point; `--from` and the length of `--last` have no effect. At least one of `--host` or `--service` is required.

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--host` | string | | Target host, matched against the `group_name` label (`HTTP ` is prepended if missing). If omitted, the host defaults to the hardcoded `api.example.com` |
| `--service` | string | | Keep only client spans whose `span_name` contains this service name |
| `--window` | string | `2m` | PromQL rate window |
| `--topk` | int | `10` | Maximum number of callers to return |
| `--from` | string | | Accepted, but has no effect |
| `--to` | string | now | Evaluation time of the instant query |
| `--last` | string | | Evaluation time is now |

**Examples:**

```bash
# Who is calling a host right now?
cubeapm traces callers --host api.example.com

# Top 20 callers at the end of an incident, 5-minute rate window
cubeapm traces callers --host api.example.com --to 2026-04-19T13:50:00Z --window 5m --topk 20 -o json
```

---

### Metrics

Query Prometheus-compatible metrics using PromQL.

#### `metrics query`

Execute an instant PromQL query at a single point in time.

```
cubeapm metrics query <promql> [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--time` | string | now | Evaluation time (RFC3339, Unix, or relative like `now-1h`) |

**PromQL syntax reference:**

```
up                                          # Simple metric
rate(http_requests_total[5m])              # Rate of a counter
sum by (service) (rate(requests_total[5m]))# Aggregation
http_requests_total{method="GET"}          # Label filter
histogram_quantile(0.99, rate(http_duration_seconds_bucket[5m]))  # Percentile
```

**Examples:**

```bash
# Check which targets are up
cubeapm metrics query 'up'

# Request rate per service
cubeapm metrics query 'sum by (service) (rate(http_requests_total[5m]))'

# Query at a specific time
cubeapm metrics query 'up' --time now-1h

# Error rate as a percentage
cubeapm metrics query 'rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) * 100'

# P99 latency
cubeapm metrics query 'histogram_quantile(0.99, sum by (le) (rate(http_duration_seconds_bucket[5m])))'

# Output as JSON
cubeapm metrics query 'up' -o json
```

#### `metrics query-range`

Execute a range PromQL query over a time window.

```
cubeapm metrics query-range <promql> [flags]
```

Alias: `cubeapm metrics range`

Returns a matrix of time series with multiple data points per series.

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--step` | string | auto | Query resolution step (e.g., `15s`, `1m`, `5m`, `1h`). If omitted, the CLI uses the range divided by 250 (minimum `1s`). |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
# Request rate over the last hour, 1-minute resolution
cubeapm metrics query-range 'rate(http_requests_total[5m])' --last 1h --step 1m

# Rate by service over 6 hours
cubeapm metrics query-range 'sum by (service) (rate(http_requests_total[5m]))' --last 6h --step 5m

# Error rate over the last day
cubeapm metrics query-range 'rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) * 100' --last 24h --step 15m

# Specific time window
cubeapm metrics query-range 'up' --from 2024-01-15T00:00:00Z --to 2024-01-16T00:00:00Z --step 1h

# Output as JSON for graphing
cubeapm metrics query-range 'rate(http_requests_total[5m])' --last 1h -o json
```

#### `metrics labels`

List all available metric label names.

```
cubeapm metrics labels [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
cubeapm metrics labels
cubeapm metrics labels --last 24h
cubeapm metrics labels -o json
```

#### `metrics label-values`

List all values for a specific metric label.

```
cubeapm metrics label-values <label> [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
# List all job names
cubeapm metrics label-values job

# List all metric names
cubeapm metrics label-values __name__

# List instances seen in the last 24 hours
cubeapm metrics label-values instance --last 24h

# Output as JSON
cubeapm metrics label-values job -o json
```

#### `metrics series`

Find time series matching label selectors.

```
cubeapm metrics series [flags]
```

At least one `--match` selector is required.

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--match` | string[] | | Series selector (repeatable, PromQL label matcher syntax) |
| `--limit` | int | `0` | Maximum number of series to return (0 = unlimited) |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
# Find series matching a metric name
cubeapm metrics series --match 'up{job="api"}'

# Find multiple metrics
cubeapm metrics series --match 'http_requests_total' --match 'process_cpu_seconds_total'

# Limit results
cubeapm metrics series --match 'http_requests_total' --limit 50

# Regex matching
cubeapm metrics series --match '{__name__=~"http_.*"}' --last 24h

# Output as JSON
cubeapm metrics series --match 'up' -o json
```

---

### Logs

Query and manage logs using LogsQL syntax (VictoriaLogs-compatible).

#### `logs query`

Query logs using LogsQL syntax.

```
cubeapm logs query <logsql> [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--service` | string | | Filter by service name (prepends `service:<value>` to query) |
| `--level` | string | | Filter by log level: `error`, `warn`, `info`, `debug` (prepends `level:<value>`) |
| `--stream` | string | | Filter by log stream (prepends `_stream:<value>`) |
| `--limit` | int | `100` | Maximum number of log entries to return |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**LogsQL syntax reference:**

```
*                          # Match all logs
error                      # Keyword search
service:api-gateway        # Field filter
error AND service:api      # Boolean AND
error OR warning           # Boolean OR
NOT health_check           # Boolean NOT
_stream:{host="web-1"}     # Stream filter
re("pattern.*")            # Regex match
_time:1h                   # Time filter within query
status:>400                # Numeric comparison
```

**Examples:**

```bash
# Search all logs in the last hour
cubeapm logs query '*'

# Search for errors in a specific service
cubeapm logs query 'error' --service api-gateway --last 30m

# Filter by log level
cubeapm logs query '*' --service payments --level error --last 1h

# Filter by stream
cubeapm logs query 'timeout' --stream '{host="web-1"}' --last 2h

# Complex LogsQL expression
cubeapm logs query 'error AND service:api AND NOT health_check' --last 30m

# Limit results
cubeapm logs query 'status:500' --limit 50

# Output as JSON for scripting
cubeapm logs query 'error' --service api-gateway -o json

# Pipe to jq
cubeapm logs query 'error' -o json | jq '.["_msg"]'

# Explicit time range
cubeapm logs query 'error' --from 2024-01-15T00:00:00Z --to 2024-01-15T12:00:00Z
```

#### `logs hits`

Show log volume over time (histogram of matching entries).

```
cubeapm logs hits [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--query` | string | `*` | LogsQL query to filter entries |
| `--step` | string | auto | Time bucket size (e.g., `5m`, `1h`). If omitted, the CLI uses the range divided by 60 (minimum `1s`). |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
# All log volume over the last hour in 5-minute buckets
cubeapm logs hits --query '*' --last 1h --step 5m

# Error volume over the last 24 hours
cubeapm logs hits --query 'error' --last 24h --step 1h

# Volume for a specific service
cubeapm logs hits --query 'service:api-gateway' --last 6h --step 15m

# Output as JSON
cubeapm logs hits --query 'error' --last 24h --step 1h -o json
```

#### `logs status`

Probe the effective log retention. Samples 24-hour hit buckets over the last `--lookback` days and reports the oldest and newest non-empty buckets.

```
cubeapm logs status [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--query` | string | `*` | LogsQL query to probe (e.g., `'service.name:api-gateway'`) |
| `--lookback` | int | `30` | Lookback window in days |

JSON output is one object: `query`, `lookbackDays`, `hasLogs`, `nonEmptyDays`, and when present `earliestNonZeroBucket`, `latestNonZeroBucket`, `retentionHours`, `note`.

**Examples:**

```bash
# How far back do logs go?
cubeapm logs status

# Retention for one service, looking back 60 days
cubeapm logs status --query 'service.name:api-gateway' --lookback 60 -o json
```

#### `logs stats`

Execute a LogsQL stats/aggregation query.

```
cubeapm logs stats <logsql> [flags]
```

The query must contain a `| stats` pipe.

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Stats functions:** `count()`, `count_uniq(field)`, `sum(field)`, `avg(field)`, `min(field)`, `max(field)`, `median(field)`, `quantile(0.99, field)`, `values(field)`

**Examples:**

```bash
# Count entries by status
cubeapm logs stats '_time:1h | stats count() by (status)'

# Count errors by service
cubeapm logs stats 'error | stats count() by (service)' --last 24h

# Count unique users per service
cubeapm logs stats '* | stats count_uniq(user_id) by (service)' --last 1h

# Top error messages
cubeapm logs stats 'level:error | stats count() by (_msg)' --last 1h

# Output as JSON
cubeapm logs stats 'error | stats count() by (service)' --last 24h -o json
```

#### `logs streams`

List log streams and their entry counts.

```
cubeapm logs streams [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--query` | string | | LogsQL query to filter streams |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
cubeapm logs streams --last 1h
cubeapm logs streams --query 'error' --last 24h
cubeapm logs streams --query 'service:api-gateway' --last 1h
cubeapm logs streams --last 1h -o json
```

#### `logs field-names`

List all log field names and their hit counts.

```
cubeapm logs field-names [flags]
```

Alias: `cubeapm logs fields`

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--query` | string | | LogsQL query to filter which entries to inspect |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
cubeapm logs field-names --last 1h
cubeapm logs field-names --query 'service:api' --last 24h
cubeapm logs field-names --query 'level:error' --last 1h
cubeapm logs fields --last 1h
cubeapm logs field-names --last 1h -o json
```

#### `logs field-values`

List values for a specific log field.

```
cubeapm logs field-values <field> [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--query` | string | | LogsQL query to filter which entries to inspect |
| `--limit` | int | `100` | Maximum number of values to return |
| `--from` | string | | Start time |
| `--to` | string | | End time |
| `--last` | string | | Relative duration from now |

**Examples:**

```bash
cubeapm logs field-values status --last 1h
cubeapm logs field-values host --query 'error' --limit 50
cubeapm logs field-values level --last 24h
cubeapm logs field-values service --last 1h
cubeapm logs field-values status --last 1h -o json
```

#### `logs delete`

Manage log deletion tasks.

##### `logs delete run`

Start a log deletion task.

```
cubeapm logs delete run <filter>
```

**WARNING:** Deletion is irreversible. Preview with `cubeapm logs query` first, giving it a window that reaches your oldest logs (its default is the last hour; the deletion task has no window). In LogsQL, `_time:>24h` matches logs older than 24 hours and `_time:<24h` matches the last 24 hours.

Uses the admin API port (default: 3199).

**Examples:**

```bash
cubeapm logs delete run '_time:>24h AND service:="test"'
cubeapm logs delete run '_stream:{env="staging"}'
cubeapm logs delete run '_time:>7d AND level:debug'
```

##### `logs delete list`

List active deletion tasks.

```
cubeapm logs delete list
```

Alias: `cubeapm logs delete ls`

##### `logs delete stop`

Stop a running deletion task.

```
cubeapm logs delete stop <task-id>
```

---

### Ingest

Push data to CubeAPM ingest endpoints (default port: 3130).

#### `ingest metrics`

Push metrics data to CubeAPM.

```
cubeapm ingest metrics [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--format` | string | `prometheus` | Data format: `prometheus` (text exposition), `otlp` (protobuf), `remote-write` (Prometheus remote write, Snappy-compressed protobuf) |
| `--file` | string | `-` (stdin) | File path or `-` for stdin |

**Examples:**

```bash
# From a file
cubeapm ingest metrics --format prometheus --file metrics.txt

# From stdin
cat metrics.txt | cubeapm ingest metrics --format prometheus

# From a Prometheus exporter
curl -s http://localhost:9090/metrics | cubeapm ingest metrics --format prometheus

# OTLP protobuf
cubeapm ingest metrics --format otlp --file metrics.pb

# Prometheus remote write (Snappy-compressed protobuf)
cubeapm ingest metrics --format remote-write --file remote-write.pb
```

#### `ingest logs`

Push log data to CubeAPM.

```
cubeapm ingest logs [flags]
```

**Flags:**

| Flag | Type | Default | Description |
|------|------|---------|-------------|
| `--format` | string | `jsonline` | Data format: `jsonline`, `otlp`, `loki`, `elastic` |
| `--file` | string | `-` (stdin) | File path or `-` for stdin |

**Format details:**

- **jsonline** - Newline-delimited JSON. Each line: `{"_time":"...","_msg":"...","service":"..."}`
- **otlp** - OpenTelemetry Protocol (protobuf binary)
- **loki** - Loki push API format (JSON with streams/values arrays)
- **elastic** - Elasticsearch bulk format (NDJSON with action/document pairs)

**Examples:**

```bash
# JSON line logs from a file
cubeapm ingest logs --format jsonline --file logs.jsonl

# From stdin
cat logs.jsonl | cubeapm ingest logs --format jsonline

# Loki format
cubeapm ingest logs --format loki --file loki-push.json

# Elasticsearch bulk format
cubeapm ingest logs --format elastic --file elastic-bulk.ndjson
```

---

### Config

Manage CLI configuration and connection profiles.

Configuration is stored at `~/.config/cubeapm-cli/config.yaml`.

#### `config view`

Show the full resolved configuration in YAML format.

```
cubeapm config view
```

#### `config set`

Set a configuration value in the current profile. Blocked in read-only mode.

```
cubeapm config set <key> <value>
```

**Valid keys:** `server`, `email`, `password`, `auth_method`, `query_port`, `ingest_port`, `admin_port`, `output`

**Examples:**

```bash
cubeapm config set server cubeapm.example.com
cubeapm config set output json
cubeapm config set query_port 3140
cubeapm config set email user@example.com
```

#### `config get`

Get a configuration value from the current profile.

```
cubeapm config get <key>
```

**Valid keys:** `server`, `email`, `password`, `auth_method`, `query_port`, `ingest_port`, `admin_port`, `output`, `current_profile`

**Examples:**

```bash
cubeapm config get server
cubeapm config get output
cubeapm config get current_profile
```

#### `config profiles list`

List all profiles. Active profile is marked with `*`.

```
cubeapm config profiles list
```

Alias: `cubeapm config profiles ls`

#### `config profiles use`

Set the active profile. Blocked in read-only mode.

```
cubeapm config profiles use <profile>
```

**Examples:**

```bash
cubeapm config profiles use production
cubeapm config profiles use staging
```

#### `config profiles delete`

Delete a profile. Blocked in read-only mode.

```
cubeapm config profiles delete <profile>
```

Alias: `cubeapm config profiles rm`

---

### Other Commands

#### `login`

Interactively configure a connection profile.

```
cubeapm login
```

Prompts for profile name, server address, authentication method (email/password or none), and port configuration. Tests the connection and saves the profile.

#### `version`

Print CLI version, commit hash, and build date. When an earlier command already checked for releases, it also prints `latest:` and `update_available:` from the local cache (never from the network).

```
cubeapm version
```

#### `update`

Check for and install the latest release on macOS, Linux, and Windows.

```
cubeapm update --check           # Report current and latest versions
cubeapm update --check -o json   # The same, as JSON
cubeapm update                   # Ask, then install
cubeapm update --yes             # Install without asking
```

| Flag | Short | Description |
|------|-------|-------------|
| `--check` | | Only check for updates, do not install |
| `--yes` | `-y` | Install without asking for confirmation |

`update` downloads the release archive for your OS and architecture, verifies its SHA-256 checksum against the release's `checksums.txt`, and replaces the binary in place. On Windows the running `cubeapm.exe` is renamed to `cubeapm.exe.old` (deleted on a later run) and the new one takes its place. If the binary's directory is not writable, `update` fails and leaves the current binary untouched: re-run it with `sudo`, or reinstall with the install script into a writable directory (`INSTALL_DIR=~/.local/bin`). In a terminal it asks `Update now? [Y/n]`; under `--no-input`, or without a terminal, it needs `--yes`. A binary that `make install` put in a Go bin directory (`$GOBIN`, `$GOPATH/bin`, or `~/go/bin`) is not replaced: `update` prints `git pull && make install` (run it in your `cubeapm-cli/cli-go` checkout) instead. `update` does not work on a `dev` build.

`update --check` always asks GitHub (bypassing the daily cache, which it then refreshes) and exits 0 whether or not an update exists. With `-o json` it prints `current_version`, `latest_version`, `update_available`, `release_url`, and `install_method` (`self` or `go`). Read-only mode blocks `update` but allows `update --check`.

**Update notice.** In an interactive terminal, cubeapm checks GitHub for a new release at most once a day, in the background (cached in `update-check.json` in the config directory), and prints a notice on stderr after the command's output, at most once a day per release. On the run that checks, the command waits at most 1 second for GitHub, so a fast command still shows the notice:

```
A new version of cubeapm is available: v<current> -> v<latest>
Update with: cubeapm update
Release notes: https://github.com/piyush-gambhir/cubeapm-cli/releases/tag/v<latest>
```

There is no check, and no network request, when stderr is not a terminal, when `CI` is set, with `--quiet` or `CUBEAPM_QUIET`, when `CUBEAPM_NO_UPDATE_NOTIFIER=1` or `NO_UPDATE_NOTIFIER=1` is set, on `dev` builds, or for `update`, `version`, `completion`, and `help`. Scripts, CI jobs, and coding agents therefore never see it. `cubeapm version` also shows the latest known release from that cache, without using the network.

---

#### `report-bug`

Report a bug in the CLI itself (a crash, wrong output, an unhelpful error, a missing feature) as a GitHub issue. The last failed command (within 15 minutes) and its error are attached, scrubbed first: only command words and flag names are kept, the values you typed are removed from the error too, and tokens, emails, URLs, hosts, IPs, ids, long numbers, names and quoted text are removed. Reports are public; preview one with `--dry-run`. Files through the GitHub CLI (`gh`) when it is signed in, otherwise prints a prefilled link. Needs no login and works under `--read-only`. Turn reporting off with `NO_BUG_REPORTS=1` (all CLIs) or `CUBEAPM_NO_BUG_REPORTS=1`: nothing is recorded and `report-bug` refuses.

```
cubeapm report-bug -t "traces search ignores --env" -d "what you ran, expected, got"
cubeapm report-bug -t "crash on logs query" --dry-run   # show the report, file nothing
```

## Common Workflows

### Investigate an error in production

```bash
# 1. Find recent error traces for a service
cubeapm traces search --service payments --status error --last 1h

# 2. Get the full trace for a specific error
cubeapm traces get <trace-id-from-above>

# 3. Check error logs around the same time
cubeapm logs query 'level:error AND service:payments' --last 1h

# 4. Check error rate metric
cubeapm metrics query 'rate(http_requests_total{service="payments",status=~"5.."}[5m])'
```

### Find slow endpoints

```bash
# 1. Search for slow traces (>1s)
cubeapm traces search --service api-gateway --min-duration 1s --last 6h

# 2. Check which operations are slow
cubeapm traces operations api-gateway --span-kind server

# 3. Get P99 latency from metrics
cubeapm metrics query 'histogram_quantile(0.99, sum by (le) (rate(http_duration_seconds_bucket{service="api-gateway"}[5m])))'
```

### Explore log schema

```bash
# 1. Discover what fields are available
cubeapm logs field-names --last 1h

# 2. See what values a field has
cubeapm logs field-values service --last 1h
cubeapm logs field-values level --last 1h

# 3. Check log streams
cubeapm logs streams --last 1h

# 4. Run targeted queries
cubeapm logs query 'service:api-gateway AND level:error' --last 1h
```

### Monitor service health

```bash
# Check all services
cubeapm traces services

# Check service dependencies
cubeapm traces dependencies --last 24h

# Check upness
cubeapm metrics query 'up'

# Log volume trend
cubeapm logs hits --query '*' --last 24h --step 1h
```

## Ports Reference

| Port | Default | Environment Variable | Description |
|------|---------|---------------------|-------------|
| Query | 3140 | `CUBEAPM_QUERY_PORT` | Traces, metrics, and log queries |
| Ingest | 3130 | `CUBEAPM_INGEST_PORT` | Metrics and log data ingestion |
| Admin | 3199 | `CUBEAPM_ADMIN_PORT` | Administrative operations (log deletion) |

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## For agents and scripts

- `-o json` on the read commands; data on stdout, messages on stderr; errors as `{"error": ...}` JSON under `-o json`, exit code 1.
- `--read-only` (or `CUBEAPM_READ_ONLY=true`, or `read_only: true` in the profile) blocks every write before a request is sent.
- `--no-input` never prompts; `cubeapm update` then needs `--yes`.
- `cubeapm commands resolve -- <args>` says whether a command line would read or write, without running it.
- `cubeapm report-bug -t "what broke"` files a scrubbed, public GitHub issue (with the last failed command attached) so agents can report CLI bugs as they hit them. Preview with `--dry-run`; turn it off with `NO_BUG_REPORTS=1` (all CLIs) or `CUBEAPM_NO_BUG_REPORTS=1`.
- Agent skill: [cubeapm/SKILL.md](cubeapm/SKILL.md). LLM manual: [docs/llms.txt](docs/llms.txt). Security: [SECURITY.md](SECURITY.md).

## Agent Skills

This CLI ships with an agent skill for coding agents (Claude, Cursor, Copilot, etc.):

```bash
npx skills add piyush-gambhir/cubeapm-cli@cubeapm
```

Once installed, coding agents automatically know how to use this CLI effectively.

For MCP clients that can't run shell commands directly (e.g. Claude Desktop), see [`cli-mcp-server/`](cli-mcp-server/), which provides a local CLI bridge exposing this CLI's traces/logs/metrics queries as MCP tools and a `/usecube` prompt.

## License

See [LICENSE](LICENSE) for details.

## Compatibility and maintenance

See [build requirements and upstream API compatibility](docs/COMPATIBILITY.md) for the checked API baseline and dependency update workflow.
