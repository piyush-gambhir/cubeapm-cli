import { Activity, ChartNoAxesCombined, ShoppingCart } from 'lucide-react';
import { site } from './site';

/** The words on the home page. */
export const home = {
  heading: 'Trace a request from your terminal',
  intro:
    'Search CubeAPM traces, logs and metrics, or let your coding agent do it.',
  /** Tabs of the demo, in the order of the sessions in demo.json. */
  examples: [
    { title: 'Trace', icon: Activity },
    { title: 'Orders', icon: ShoppingCart },
    { title: 'Load', icon: ChartNoAxesCombined },
  ],
  /** The social card's description. */
  lede:
    'Ask why something is slow. Your agent finds the request, follows its trace, reads the logs and tells you what broke.',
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
  agent: {
    service: 'CubeAPM',
    skillPath: 'cubeapm/SKILL.md',
    skillCommand: 'npx skills add piyush-gambhir/cubeapm-cli@cubeapm',
    loginCommand: 'cubeapm login',
    checkCommand: 'cubeapm traces services -o json',
    resolveCommand: 'cubeapm commands resolve -- logs delete run \'service:checkout\'',
    envPrefix: 'CUBEAPM',
    reads: ['traces search', 'logs query'],
    writes: ['ingest metrics', 'logs delete run'],
  },
  cards: {
    title: 'Every card is one command',
    body: 'Pick one to copy the command behind it.',
  },
  coversIntro: 'Traces, metrics and logs, all asked for the same way.',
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
  signIn: {
    title: 'Sign in',
    body: 'Enter your server address, and a login if it needs one.',
    command: 'cubeapm login',
  },
};
