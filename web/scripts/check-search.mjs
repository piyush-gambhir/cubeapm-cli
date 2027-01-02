import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

// The search engine Fumadocs uses, at the version it uses.
const { create, load, search } = createRequire(import.meta.resolve('fumadocs-core/search/server'))('zbsearch');

const exported = await readFile(new URL('../out/api/search', import.meta.url), 'utf8');
const index = create({ schema: { _: 'string' } });
load(index, JSON.parse(exported));
const results = (await search(index, { term: 'installation' })).hits.map((hit) => hit.document);
assert.ok(results.length > 0, 'exported search index returned no installation results');
assert.ok(results.some((result) => /^\/docs(?:[\/#?]|$)/.test(result.url)), 'missing documentation links');
console.log(`Static search verified: ${results.length} installation results`);
const chunks = new URL('../out/_next/static/chunks/', import.meta.url);
const files = (await readdir(chunks, { recursive: true })).filter((f) => f.endsWith('.js'));
const prefixed = await Promise.all(files.map(async (f) => (await readFile(new URL(f, chunks), 'utf8')).includes('/cubeapm-cli/api/search')));
assert.ok(prefixed.some(Boolean), 'the search client does not request /cubeapm-cli/api/search');
console.log('Search client uses the basePath endpoint');
