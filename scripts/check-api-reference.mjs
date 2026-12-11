import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const input = path.join(root, 'lib/api/reference');
const output = path.join(root, 'content/docs/current/api');
let count = 0;
for (const file of (await readdir(input)).filter(file => file.endsWith('.json'))) {
  const { owner, revision, entries, document } = JSON.parse(await readFile(path.join(input, file), 'utf8'));
  const summaries = JSON.parse(await readFile(path.join(root, 'lib/api/summaries', file), 'utf8'));
  assert.deepEqual(Object.keys(summaries).sort(), entries.map(entry => `${entry.method.toUpperCase()} ${entry.path}`).sort(), `${owner}: missing or stale summaries`);
  assert.match(revision, /^[0-9a-f]{40}$/);
  const operations = new Set();
  const ids = new Set();
  const generated = (await readdir(path.join(output, owner), { recursive: true })).filter(file => path.basename(file).startsWith('endpoint-') && file.endsWith('.mdx'));
  assert.equal(generated.length, entries.length, `${owner}: generated page count`);
  const overview = await readFile(path.join(output, owner, 'index.mdx'), 'utf8');
  const rows = new Map([...overview.matchAll(/<a className="api-operation-link" id="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(([, id, body]) => [id, body]));
  assert.equal(rows.size, entries.length, `${owner}: overview row count`);
  for (const entry of entries) {
    const key = `${entry.method} ${entry.path}`;
    assert(!operations.has(key), `${owner}: duplicate ${key}`);
    assert(!ids.has(entry.id), `${owner}: duplicate anchor ${entry.id}`);
    operations.add(key); ids.add(entry.id);
    const active = !entry.availability || entry.availability === 'active';
    if (active) assert(document.paths[entry.path]?.[entry.method], `${owner}: missing operation ${key}`);
    assert(overview.includes(`id="${entry.id}"`), `${owner}: lost old anchor ${entry.id}`);
    const summary = summaries[`${entry.method.toUpperCase()} ${entry.path}`];
    assert(typeof summary === 'string' && /[\u4e00-\u9fff]/.test(summary) && summary.trim().length >= 4, `${owner}: empty/non-Chinese summary for ${key}`);
    assert(rows.get(entry.id)?.includes(`${summary}</span>`), `${owner}: summary missing from overview for ${key}`);
    const pages = generated.filter(file => path.basename(file) === `${entry.id}.mdx`);
    assert.equal(pages.length, 1, `${owner}: duplicated/missing operation page`);
    const mdx = await readFile(path.join(output, owner, pages[0]), 'utf8');
    assert.equal(mdx.includes(`<OpenApiOperation owner="${owner}" id="${entry.id}" />`), active);
    if (!active) assert.ok(entry.notice && mdx.includes(entry.notice), `Missing implementation status: ${key}`);
  }
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (value.$ref) {
      assert(value.$ref.startsWith('#/'), `External ref in ${owner}`);
      let target = document;
      for (const key of value.$ref.slice(2).split('/')) target = target?.[key.replaceAll('~1', '/').replaceAll('~0', '~')];
      assert(target, `Unresolved ${owner} ${value.$ref}`);
    }
    Object.values(value).forEach(visit);
  }
  visit(document);
  count += entries.length;
}
console.log(`Verified ${count} API pages and Chinese overview summaries, unique operations, schema references and legacy anchors.`);
