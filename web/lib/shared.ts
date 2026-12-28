import { site } from './site';

const [user, repo] = site.repo.split('/');

export const siteUrl = `https://projects.piyushgambhir.com/${repo}`;
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';

export function sourcePath(pagePath: string): string {
  return `web/content/docs/${pagePath}`;
}

export const gitConfig = { user, repo, branch: 'main' };
