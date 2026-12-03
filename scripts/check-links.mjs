import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../out/', import.meta.url));
async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(entry => entry.isDirectory()
    ? walk(path.join(directory, entry.name))
    : [path.join(directory, entry.name)]));
  return groups.flat();
}
let checked = 0;
const failures = new Set();
for (const file of (await walk(root)).filter(file => file.endsWith('.html'))) {
  const html = await readFile(file, 'utf8');
  const relative = path.relative(root, file).replaceAll(path.sep, '/');
  const route = '/' + relative.replace(/index\.html$/, '');
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (/^(?:[a-z]+:|\/\/|#)/i.test(href)) continue;
    const url = new URL(href, `https://docs.local${route}`);
    const pathname = decodeURIComponent(url.pathname);
    const target = path.join(root, pathname);
    const candidates = [target, path.join(target, 'index.html'), target + '.html'];
    const exists = await Promise.all(candidates.map(candidate => stat(candidate).then(info => info.isFile()).catch(() => false)));
    checked++;
    if (!exists.some(Boolean)) failures.add(`${relative}: ${href}`);
  }
}
if (failures.size) {
  console.error([...failures].join('\n'));
  process.exit(1);
}
console.log(`通过：检查 ${checked} 个内部链接，未发现目标文件缺失。`);
