import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = process.cwd();
const input = path.join(root, 'lib/api/reference');
const output = path.join(root, 'content/docs/current/api');
const escapeMdx = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('{', '&#123;').replaceAll('}', '&#125;');
const groupSlugs = {
  '调用日志': 'logs', '存储管理': 'storage', '创作能力': 'creative', '代码智能体': 'agents', '应用连接': 'connections',
  '会话与状态': 'session', '应用目录': 'applications', '运行与配置': 'runtime', '文件管理': 'files',
  '导入记录': 'imports', '任务与资源': 'tasks', '连接与交接': 'bridges', '集成管理': 'integrations',
  '模型与连接': 'models', '资源库': 'resources', '身份与授权': 'identity',
  '项目、节点与快照': 'projects', '分镜、预演与合成': 'storyboards', '素材卡片与结果': 'assets', '生成任务与批次': 'generation',
  '导入与导出': 'transfer', '模板库与应用': 'templates', '项目文档与编辑': 'projects',
  '项目与标注文档': 'projects', '片段转录与导入': 'transcription', '音频、波形与导出': 'audio',
  '快照与迁移': 'snapshots', '项目与剧情编辑': 'projects', '素材与原件': 'assets', '录音标注导入': 'annotation',
  '视频导出与工坊交接': 'video', '语音转录与对白匹配': 'transcription',
  '知识库、检索与复用': 'knowledge', '笔记与修订': 'notes', '多维表与 CSV': 'tables', '导入、导出与素材': 'transfer',
  '外部同步与核对': 'sync', '写作模型与事件流': 'writing', '社区、发布与权限': 'community',
  '项目与快照': 'projects', '时间线与批次编辑': 'timeline', '素材与交付': 'assets', '渲染、处理任务与回执': 'render',
};
let total = 0;
const generatedFiles = new Set();
for (const file of (await readdir(input)).filter(file => file.endsWith('.json')).sort()) {
  const reference = JSON.parse(await readFile(path.join(input, file), 'utf8'));
  const { owner, title, entries } = reference;
  // Editorial summaries live outside provider contracts, keyed by exact operation.
  const summaries = JSON.parse(await readFile(path.join(root, 'lib/api/summaries', file), 'utf8'));
  assert.deepEqual(Object.keys(summaries).sort(), entries.map(entry => `${entry.method.toUpperCase()} ${entry.path}`).sort(), `${owner}: missing or stale API summaries`);
  const priority = {
    core: ['identity', 'session', 'applications', 'models', 'tasks', 'files', 'integrations', 'resources', 'connections', 'bridges', 'creative', 'agents', 'storage', 'logs', 'imports', 'runtime'],
    'presentation-workshop': ['projects', 'templates', 'transfer'],
    'galgame-workshop': ['projects', 'assets', 'transcription', 'annotation', 'video', 'snapshots'],
    'thought-workshop': ['notes', 'knowledge', 'tables', 'transfer', 'writing', 'sync', 'community'],
  }[owner];
  const groups = new Map([...Map.groupBy(entries, entry => entry.group)].sort((a, b) =>
    priority ? priority.indexOf(groupSlugs[a[0]]) - priority.indexOf(groupSlugs[b[0]]) : 0));
  const directory = path.join(output, owner);
  await mkdir(directory, { recursive: true });
  const generated = [];
  for (const [group, operations] of groups) {
    const slug = groupSlugs[group];
    if (!slug) throw new Error(`Missing group slug: ${group}`);
    const folder = path.join(directory, slug);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, 'meta.json'), JSON.stringify({ title: group, defaultOpen: false, pages: operations.map(entry => entry.id) }, null, 2) + '\n');
    generated.push(`## ${group}\n\n<div className="api-operation-list">\n`);
    for (const entry of operations) {
      const { id, method, path: route } = entry;
      const label = `${method.toUpperCase()} ${route}`;
      const publishedLabel = `${method.toUpperCase()} ${entry.publicPath ?? route}`;
      const active = !entry.availability || entry.availability === 'active';
      const states = { workshop: '工坊素材接口', conditional: '安装授权入口', internal: '进程内调用', unavailable: '当前返回 503', unmounted: '旧地址', 'route-only': '已注册' };
      const summary = summaries[label];
      assert(typeof summary === 'string' && /[\u4e00-\u9fff]/.test(summary) && summary.trim().length >= 4, `${owner}: missing Chinese summary for ${label}`);
      const href = `/docs/current/api/${owner}/${slug}/${id}/`;
      generated.push(`<a className="api-operation-link" id="${id}" href="${href}"><span className="http-method" data-method="${method.toUpperCase()}">${method.toUpperCase()}</span><code>${escapeMdx(entry.publicPath ?? route)}</code><span className="api-operation-summary">${escapeMdx(active ? summary : states[entry.availability] + ' · ' + summary)}</span></a>\n`);
      const evidence = entry.sourcePath ? `实现依据　\`${entry.sourcePath}\`${entry.line ? '，第 ' + entry.line + ' 行' : ''}。\n\n` : '';
      const content = active ? `${summary}\n\n${evidence}<OpenApiOperation owner="${owner}" id="${id}" />` :
        `${entry.notice}\n\n${evidence}[查看本产品的接口目录](/docs/current/api/${owner}/)`;
      const body = `---\ntitle: ${JSON.stringify(publishedLabel)}\ndescription: ${JSON.stringify(`${title} · ${group}${active ? '' : ' · ' + states[entry.availability]}`)}\nfull: true\n---\n\n${content}\n`;
      const pageFile = path.join(folder, `${id}.mdx`);
      generatedFiles.add(pageFile);
      await writeFile(pageFile, body);
      total++;
    }
    generated.push('</div>\n');
  }
  await writeFile(path.join(directory, 'meta.json'), JSON.stringify({ title: `${title} API`, pages: ['index', ...[...groups.keys()].map(group => groupSlugs[group])] }, null, 2) + '\n');
  const overviewFile = path.join(directory, 'index.mdx');
  let overview = await readFile(overviewFile, 'utf8');
  const start = '{/* API-INDEX:START */}', end = '{/* API-INDEX:END */}';
  const section = `${start}\n\n${generated.join('\n')}\n${end}`;
  overview = overview.includes(start) ? overview.slice(0, overview.indexOf(start)) + section + overview.slice(overview.indexOf(end) + end.length) : overview.trimEnd() + '\n\n' + section + '\n';
  await writeFile(overviewFile, overview);
}
console.log(`Generated ${total} API operation pages from reviewed references.`);

// Only remove stale files created by this generator, never authored overviews.
for (const file of await readdir(output, { recursive: true })) {
  const absolute = path.join(output, file);
  if (!path.basename(file).startsWith('endpoint-') || !file.endsWith('.mdx') || generatedFiles.has(absolute)) continue;
  if ((await readFile(absolute, 'utf8')).includes('<OpenApiOperation ')) await rm(absolute);
}
