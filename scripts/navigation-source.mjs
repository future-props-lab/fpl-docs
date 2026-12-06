import { readdir, readFile } from 'node:fs/promises';
import { loader } from 'fumadocs-core/source';
import { organizeDocumentationTree } from '../lib/navigation.ts';

// Use the real content paths and meta.json ordering with the production loader.
// Navigation only consumes the title from MDX; no MDX rendering is needed here.
export async function loadNavigationSource() {
  const root = new URL('../content/docs/', import.meta.url);
  const files = [];
  async function walk(directory = '') {
    for (const entry of await readdir(new URL(directory, root), { withFileTypes: true })) {
      const path = directory + entry.name;
      if (entry.isDirectory()) { await walk(path + '/'); continue; }
      if (entry.name !== 'meta.json' && !/\.mdx?$/.test(entry.name)) continue;
      const text = await readFile(new URL(path, root), 'utf8');
      if (entry.name === 'meta.json') files.push({ type: 'meta', path, data: JSON.parse(text) });
      else {
        const title = text.match(/^title: (.+)$/m)?.[1]?.replace(/^['"]|['"]$/g, '');
        files.push({ type: 'page', path, data: { title } });
      }
    }
  }
  await walk();
  return loader({ baseUrl: '/docs', source: { files }, plugins: [{
    name: 'documentation-sections', transformPageTree: { root: organizeDocumentationTree },
  }] });
}
