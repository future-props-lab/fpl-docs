import { cp, readFile, writeFile, access, readdir, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const version = process.argv[2];
if (!version || !/^\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error('用法：pnpm docs:version 1.0.0（版本名只允许数字版本及预发布后缀）');
  process.exit(1);
}
const root = fileURLToPath(new URL('../content/docs/', import.meta.url));
const target = path.join(root, version);
try {
  await access(target);
  console.error(`版本 ${version} 已存在，不会覆盖。`);
  process.exit(1);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
// Copy refuses existing entries, including a destination created concurrently.
await cp(path.join(root, 'current'), target, { recursive: true, force: false, errorOnExist: true });
// Freeze provider references together with the pages that render them.
const references = fileURLToPath(new URL('../lib/api/reference/', import.meta.url));
const frozen = fileURLToPath(new URL(`../lib/api/versions/${version}/`, import.meta.url));
await mkdir(path.dirname(frozen), { recursive: true });
await cp(references, frozen, { recursive: true, force: false, errorOnExist: true });
async function rewrite(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await rewrite(file);
    else if (/\.mdx?$/.test(entry.name)) {
      const raw = await readFile(file, 'utf8');
      await writeFile(file, raw.replaceAll('/docs/current/', `/docs/${version}/`)
        .replace(/(<OpenApiOperation owner="[^"]+" id="[^"]+")/g, `$1 version="${version}"`));
    }
  }
}
await rewrite(target);
const metaPath = path.join(target, 'meta.json');
const meta = JSON.parse(await readFile(metaPath, 'utf8'));
await writeFile(metaPath, JSON.stringify({ ...meta, title: version, root: 'version' }, null, 2) + '\n');
console.log(`已创建文档快照 ${version}：/docs/${version}/。请构建并审阅后再提交。`);
