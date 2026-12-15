// Run in the workspace with the provider checkouts used for the documentation review.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = fileURLToPath(new URL('../', import.meta.url));
const repos = process.argv[2] ? resolve(process.argv[2]) : resolve(docs, '..');
const design = join(docs, 'content/docs/current/development/design');
const sources = JSON.parse(await readFile(join(docs, 'public/course/design-source-baseline.json'), 'utf8'));
for (const [name, entry] of Object.entries(sources)) {
  const digest = createHash('sha256').update(await readFile(join(repos, name))).digest('hex');
  assert.equal(digest, entry.sha256, `源码变化，请复核对应文档和图：${name}`);
}

// New feature pages record implementation evidence in the shared review ledger.
const reviewRows = (await readFile(join(docs, '.agent-workbench/verification/current-content/pages.tsv'), 'utf8')).trimEnd().split('\n');
const columns = reviewRows.shift().split('\t');
const reviewed = new Map(reviewRows.map(line => { const fields = line.split('\t'); return [fields[columns.indexOf('page')], fields[columns.indexOf('source_files')]]; }));
let featureCount = 0;
let audioText = '';
for (const product of ['core', 'audio-annotation']) {
  for (const group of ['features', 'integrations']) {
    const dir = join(design, product, group);
    const { pages } = JSON.parse(await readFile(join(dir, 'meta.json'), 'utf8'));
    for (const name of await readdir(dir)) {
      if (!name.endsWith('.mdx') || name === 'index.mdx' || name === 'go-sdk.mdx') continue;
      const page = await readFile(join(dir, name), 'utf8');
      assert.ok(pages.includes(name.slice(0, -4)), `目录缺少 ${product}/${group}/${name}`);
      const evidence = reviewed.get(`current/development/design/${product}/${group}/${name}`);
      assert.ok((page.includes('```mermaid') || page.includes('<ArchitectureDiagram')) && (page.includes('实现依据') || evidence), `流程或依据缺失：${name}`);
      if (product === 'audio-annotation') audioText += page + '\n';
      featureCount++;
    }
  }
}
const sdk = join(repos, 'fpl-core/packages/go/core-client');
const methods = new Set();
for (const name of await readdir(sdk)) {
  if (!name.endsWith('.go') || name.endsWith('_test.go')) continue;
  const code = await readFile(join(sdk, name), 'utf8');
  for (const match of code.matchAll(/^func \(\w+ \*Client\) ([A-Z]\w+)\(/gm)) methods.add(match[1]);
}
const index = join(design, 'core/integrations/go-sdk.mdx');
const indexText = await readFile(index, 'utf8');
const entries = [...indexText.matchAll(/^\| `(\w+)` \| \[.*?\]\(([^)]+)\)/gm)];
assert.deepEqual(new Set(entries.map(entry => entry[1])), methods, 'Go SDK 方法索引与提供方不一致');
for (const entry of entries) await access(resolve(dirname(index), entry[2]));

const operations = JSON.parse(await readFile(join(repos, 'audio-annotation/src/operations.json'), 'utf8'));
for (const { method, path } of operations) {
  assert.ok(audioText.includes("`" + method + " " + path + "`"), `录音标注功能页缺少 ${method} ${path}`);
}
console.log(`已复核 ${Object.keys(sources).length} 个源码文件、${featureCount} 张功能页、${methods.size} 个 Go 客户端方法、${operations.length} 项录音标注连接器操作。`);
