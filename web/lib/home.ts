import { site } from './site';

/** The words on the home page. */
export const home = {
  lede:
    'Go from a failing request to its trace, its logs and its metrics without leaving the terminal.',
  platforms: 'For macOS and Linux.',
  installNote: 'This gets the latest release and puts it on your machine.',
  structuredDescription: site.description,
  keywords: [
    'coding agent',
    'AI agent CLI',
    'agent harness',
    'MCP-free shell integration',
    'terminal automation',
    'cubeapm automation',
  ],
  coversIntro: 'Traces, metrics and logs, queried the same way.',
  areas: [
    {
      title: 'Traces',
      body: 'Search by service, status and duration, view the span waterfall, and see which services call each other.',
      href: '/docs/commands/traces',
    },
    {
      title: 'Metrics',
      body: 'Run PromQL for a moment or a time range, and look up labels and series.',
      href: '/docs/commands/metrics',
    },
    {
      title: 'Logs',
      body: 'Search with LogsQL, chart volume over time, and explore fields and retention.',
      href: '/docs/commands/logs',
    },
    {
      title: 'Sending data',
      body: 'Push metrics and logs in, and manage log deletion tasks.',
      href: '/docs/commands/ingest-config',
    },
    {
      title: 'Accounts',
      body: 'Sign in with email and password, or connect to a server with no login. Save each server as a profile.',
      href: '/docs/authentication',
    },
  ],
  steps: [
    {
      title: 'Connect',
      body: 'Enter your server address, and a login if it needs one.',
      command: 'cubeapm login',
    },
    {
      title: 'Try it',
      body: 'Find requests that failed in the last hour.',
      command: 'cubeapm traces search --status error --last 1h',
    },
  ],
};
