import { cp, readFile, writeFile, access } from 'node:fs/promises';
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
const metaPath = path.join(target, 'meta.json');
const meta = JSON.parse(await readFile(metaPath, 'utf8'));
await writeFile(metaPath, JSON.stringify({ ...meta, title: version, root: 'version' }, null, 2) + '\n');
console.log(`已创建文档快照 ${version}：/docs/${version}/。请构建并审阅后再提交。`);
