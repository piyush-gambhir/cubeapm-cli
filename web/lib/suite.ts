export interface SuiteProject {
  name: string;
  href: string;
  about: string;
}

const project = (name: string, about: string): SuiteProject => ({
  name,
  href: `https://projects.piyushgambhir.com/${name}`,
  about,
});

export const suite: readonly SuiteProject[] = [
  project('jira-cli', 'Issues, sprints and boards in Jira'),
  project('cubeapm-cli', 'Traces, metrics and logs in CubeAPM'),
  project('es-cli', 'Searches, indices and clusters in Elasticsearch'),
  project('grafana-cli', 'Dashboards, queries and alerts in Grafana'),
  project('jenkins-cli', 'Jobs, builds and logs in Jenkins'),
  project('nginxpm-cli', 'Hosts and certificates in Nginx Proxy Manager'),
  project('bing-webmaster-cli', 'Search traffic and crawling in Bing'),
  project('gsc-cli', 'Search traffic and indexing in Google'),
  project('freshdesk-cli', 'Tickets and customers in Freshdesk'),
  project('reckon', 'One place for agents to use all of your tools'),
];

export function getOtherSuiteProjects(currentSite: string): SuiteProject[] {
  const currentName = currentSite.split('/').at(-1)?.replace(/\.git$/, '');

  return suite.filter(({ name }) => name !== currentName);
}
