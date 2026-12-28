export const site = {
  name: 'CubeAPM CLI',
  binary: 'cubeapm',
  logo: 'cubeapm',
  repo: 'piyush-gambhir/cubeapm-cli',
  tagline: 'Give your agent CubeAPM',
  description:
    'An independent, unofficial open-source CLI for CubeAPM that is not affiliated with CubeAPM or its vendor. Query distributed traces, Prometheus-compatible metrics, and VictoriaLogs-compatible logs from one binary.',
  accent: 'oklch(0.72 0.14 300)',
  accentHex: '#b28fef',
  /** The one bright colour that plays against the accent. It must carry dark text. */
  highlight: 'oklch(0.91 0.2 122)',
  installCommand:
    'curl -sSfL https://raw.githubusercontent.com/piyush-gambhir/cubeapm-cli/main/install.sh | sh',
  /** Page, link preview and post descriptions for the home page. */
  metadata: {
    description:
      'Independent, unofficial CubeAPM CLI for any coding agent or shell harness to manage traces, metrics, and logs with JSON/YAML, read-only, no-input automation.',
    openGraph:
      'Agent-ready and harness-agnostic, this independent, unofficial CubeAPM CLI manages traces, metrics, and logs with JSON/YAML, read-only, no-input automation.',
    twitter:
      'Agent-ready and harness-agnostic, this independent, unofficial CubeAPM CLI manages traces, metrics, and logs with JSON/YAML, read-only, no-input automation.',
  },
};
