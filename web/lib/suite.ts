export interface SuiteProject {
  name: string;
  href: string;
  about: string;
  logo: string;
  accent: string;
}

const project = (name: string, about: string, logo: string, accent: string): SuiteProject => ({
  name,
  href: `https://projects.piyushgambhir.com/${name}`,
  about,
  logo,
  accent: `oklch(${accent})`,
});

export const suite: readonly SuiteProject[] = [
  project('jira-cli', 'Issues, sprints and boards in Jira', 'jira', '0.72 0.13 235'),
  project('cubeapm-cli', 'Traces, metrics and logs in CubeAPM', 'cubeapm', '0.72 0.14 300'),
  project('es-cli', 'Searches, indices and clusters in Elasticsearch', 'es', '0.75 0.12 185'),
  project('grafana-cli', 'Dashboards, queries and alerts in Grafana', 'grafana', '0.75 0.15 60'),
  project('jenkins-cli', 'Jobs, builds and logs in Jenkins', 'jenkins', '0.71 0.16 30'),
  project('nginxpm-cli', 'Hosts and certificates in Nginx Proxy Manager', 'nginxpm', '0.75 0.15 150'),
  project('bing-webmaster-cli', 'Search traffic and crawling in Bing', 'bing', '0.72 0.15 355'),
  project('gsc-cli', 'Search traffic and indexing in Google', 'gsc', '0.72 0.13 265'),
  project('freshdesk-cli', 'Tickets and customers in Freshdesk', 'freshdesk', '0.82 0.18 116'),
  project('reckon', 'One place for agents to use all of your tools', 'reckon', '0.85 0.21 150'),
];

export function getOtherSuiteProjects(currentSite: string): SuiteProject[] {
  const currentName = currentSite.split('/').at(-1)?.replace(/\.git$/, '');

  return suite.filter(({ name }) => name !== currentName);
}
