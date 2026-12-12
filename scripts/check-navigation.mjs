import assert from 'node:assert/strict';
import { searchPath } from 'fumadocs-core/breadcrumb';
import { getLayoutTabs, isLayoutTabActive } from 'fumadocs-ui/layouts/shared';
import { apiScopes, getApiScope, contextualApiHref, sharedApiSourceSlugs, scopeWorkshopNavigation,
  documentationScopes, documentationScopeHref, getDocumentationScope, contextualGuideHref,
  sharedGuideSourceSlugs, sharedGuidePages, sharedDocumentationSourceSlugs, legacyScopeRedirect,
  scopedDocumentationHref, getDocumentationSection, contextualDocumentationHref } from '../lib/navigation.ts';
import { loadNavigationSource } from './navigation-source.mjs';

const source = await loadNavigationSource();
// Adding a new chapter requires an explicit scope decision. The historical
// overview and the workshop comparison pages are shared across products.
for (const {url} of source.getPages()) {
  const chapter = /^\/docs\/current\/development\/course\/([^/]+)/.exec(url)?.[1];
  if (chapter && !['11-workshops', 'workshops'].includes(chapter)) {
    assert.equal(getDocumentationScope(url), 'audio-annotation', '请显式声明新增课程的产品归属或共享范围 ' + url);
  }
}
const future = '/docs/current/development/course/new-chapter/';
assert.equal(getDocumentationScope(future), 'core');
assert.equal(getDocumentationScope(scopedDocumentationHref(future, 'video-editor')), 'video-editor');
assert.equal(legacyScopeRedirect(['current', 'development', 'video-editor', 'course', 'new-chapter']), undefined);
assert.equal(getDocumentationScope('/docs/current/development/course/storage/queries/'), 'audio-annotation');
const tree = source.getPageTree();
const original = JSON.stringify(tree);
const commonPages = source.getPages().filter(p => /\/api\/conventions$/.test(p.url));
const aliases = commonPages.flatMap(p => apiScopes.filter(([owner]) => owner !== 'core').map(([owner]) =>
  ({ url: contextualApiHref(p.url, p.url.replace('/conventions', `/${owner}`)) })));
const scopedSourcePages = source.getPages().filter(p => ['guides', 'development'].includes(getDocumentationSection(p.url)));
const guideAliases = scopedSourcePages.flatMap(p => apiScopes.map(([owner]) => ({ url: scopedDocumentationHref(p.url, owner) })));
const pages = [...source.getPages(), ...aliases, ...guideAliases];
let checks = 0;
function inspect(url) {
  const scoped = scopeWorkshopNavigation(tree, url);
  const path = searchPath(scoped.children, url);
  assert.ok(path, `Page missing from scoped navigation: ${url}`);
  const roots = path.filter(node => node.type === 'folder' && node.root);
  const section = /\/api(?:\/|$)/.test(url) ? 'API 参考' : /\/development(?:\/|$)/.test(url) ? '系统设计' :
    /\/(guides|workshops)(?:\/|$)/.test(url) ? '使用指南' : undefined;
  if (section) {
    assert.equal(roots.at(-1)?.name, section, `Wrong section: ${url}`);
    assert.equal(roots.at(-2)?.root, 'version', `Missing version: ${url}`);
    const activeTabs = getLayoutTabs(scoped).filter(tab => isLayoutTabActive(tab, path, url));
    assert.equal(activeTabs.filter(tab => tab.$folder?.root === true).length, 1, `Ambiguous section tab: ${url}`);
    assert.equal(activeTabs.filter(tab => tab.$folder?.root === 'version').length, 1, `Ambiguous version: ${url}`);
  }
  if (section === 'API 参考') {
    const owner = getApiScope(url);
    const current = roots.at(-1);
    const convention = current.children.find(node => node.name === '调用、修订与错误');
    assert.equal(getApiScope(convention.url), owner, `Shared page loses provider: ${url}`);
    const providerLinks = current.children.filter(node => node.type === 'page' &&
      apiScopes.some(([id]) => node.url.endsWith(`/api/${id}`)));
    // The API section itself has Core as its index; visible children have only the chosen owner.
    assert.deepEqual(providerLinks.map(node => getApiScope(node.url)), [owner], `Mixed provider sidebar: ${url}`);
  }
  checks++;
  return path;
}
for (const page of pages) {
  inspect(page.url);
  inspect(page.url + '/');
}
// Direct navigation, refresh and history must derive the same state from the URL,
// regardless of the previously selected provider.
for (const [from] of apiScopes) for (const [to] of apiScopes) {
  inspect(`/docs/current/api/${from}`);
  inspect(`/docs/current/api/${to}`);
  const shared = contextualApiHref('/docs/current/api/conventions', `/docs/current/api/${to}`);
  inspect(shared);
  assert.deepEqual(sharedApiSourceSlugs(shared.slice('/docs/'.length).split('/')), ['current', 'api', 'conventions']);
  inspect(`/docs/current/api/${from}`);
}
// Every selector destination is a published page. Moving between guide tabs
// must retain the selected workshop/Core without depending on client storage.
for (const [owner] of documentationScopes) {
  for (const section of ['guides', 'development']) {
    const url = documentationScopeHref('/docs/current/guides/', section, owner).replace(/\/$/, '');
    const canonical = `/docs/${sharedDocumentationSourceSlugs(url.slice('/docs/'.length).split('/')).join('/')}`;
    assert.ok(source.getPages().some(page => page.url === canonical), `Missing scope destination: ${url}`);
    assert.equal(getDocumentationScope(url), owner, `Scope lost at destination: ${url}`);
    inspect(url);
    inspect(url + '/');
    const sidebar = searchPath(scopeWorkshopNavigation(tree, url).children, url)
      .filter(node => node.type === 'folder' && node.root).at(-1);
    if (section === 'development') {
      assert.deepEqual(sidebar.children.map(item => item.name),
        ['系统总览', '界面功能', '应用集成', '数据设计', '协作与调度', '鉴权与隔离', '开发与维护'],
        `Missing system design directory for ${owner}`);
    }
    const links = [];
    function collect(nodes) {
      for (const node of nodes) {
        if (node.type === 'page') links.push(node.url);
        else if (node.type === 'folder') collect(node.children);
      }
    }
    collect(sidebar.children);
    for (const link of links) {
      assert.equal(getDocumentationScope(link), owner, `Unrelated scope in sidebar: ${url} -> ${link}`);
    }
    const otherSection = section === 'guides' ? 'development' : 'guides';
    const next = documentationScopeHref(url, otherSection, getDocumentationScope(url));
    assert.equal(getDocumentationScope(next), owner, `Switching section loses scope: ${url}`);
    {
      const api = documentationScopeHref(url, 'api', owner);
      assert.equal(getDocumentationScope(api), owner, `Switching to API loses scope: ${url}`);
      assert.equal(documentationScopeHref(api, section, getDocumentationScope(api)).replace(/\/$/, ''), url);
    }
  }
}
// Reproduce Core/workshop -> quick start -> FAQ/workflow -> product overview.
// Reading shared content must keep exactly the same directory arrangement.
for (const [owner] of apiScopes) {
  const entry = documentationScopeHref('/docs/current/guides/', 'guides', owner).replace(/\/$/, '');
  function guideDirectory(url) {
    return searchPath(scopeWorkshopNavigation(tree, url).children, url)
      .filter(node => node.type === 'folder' && node.root).at(-1).children;
  }
  const directory = JSON.stringify(guideDirectory(entry));
  for (const name of sharedGuidePages) {
    const href = `/docs/current/guides/${name}/`;
    const contextual = contextualGuideHref(href, entry);
    assert.equal(getDocumentationScope(contextual), owner);
    assert.equal(JSON.stringify(guideDirectory(contextual)), directory, `Shared guide changes directory: ${entry} -> ${contextual}`);
    assert.deepEqual(sharedGuideSourceSlugs(contextual.slice('/docs/'.length).split('/').filter(Boolean)), ['current', 'guides', name]);
    assert.equal(contextualGuideHref(contextual, contextual), contextual, 'Contextual URLs must be idempotent');
    assert.equal(contextualGuideHref(`${href}#section`, entry), `${contextual}#section`);
    assert.equal(contextualGuideHref(`${href}?example=1`, entry), `${contextual}?example=1`);
    assert.equal(getDocumentationScope(contextualGuideHref(href, '/docs/current/guides/')), 'core', 'Public entry defaults to Core');
    inspect(contextual.replace(/\/$/, ''));
    inspect(contextual);
  }
}
// Reading any article, including other products, must never change the chosen
// directory. Off-directory pages remain in the section index, not a new row.
assert.ok(!documentationScopes.some(([owner]) => owner === 'all'));
for (const [owner] of documentationScopes) for (const section of ['guides', 'development']) {
  const entry = documentationScopeHref('/docs/current/guides/', section, owner);
  function directory(url) {
    return searchPath(scopeWorkshopNavigation(tree, url).children, url)
      .filter(node => node.type === 'folder' && node.root).at(-1).children;
  }
  const baseline = JSON.stringify(directory(entry));
  for (const page of scopedSourcePages.filter(page => getDocumentationSection(page.url) === section)) {
    const url = contextualDocumentationHref(page.url, entry);
    const actual = getDocumentationScope(url);
    const expected = actual === owner ? baseline : JSON.stringify(directory(documentationScopeHref(url, section, actual)));
    assert.equal(JSON.stringify(directory(url)), expected, `Article rearranges destination directory: ${url}`);
    const canonical = `/docs/${sharedDocumentationSourceSlugs(url.slice('/docs/'.length).split('/')).join('/')}`;
    assert.equal(canonical, page.url, `Wrong source for scoped article: ${url}`);
    assert.equal(scopedDocumentationHref(url, owner), url, `Scoped article is not idempotent: ${url}`);
    inspect(url);
  }
}
// Verify the target source as well as the scope prefix. The original bug passed URL-only checks.
const chapters = { 'visual-workshop': 'visual', 'thought-workshop': 'thought', 'video-editor': 'video',
  'presentation-workshop': 'presentation', 'galgame-workshop': 'galgame', 'audio-annotation': 'annotation' };
const sourceUrls = new Set(source.getPages().map(page => page.url));
for (const [owner] of documentationScopes) {
  const entry = documentationScopeHref('/docs/current/development/', 'development', owner);
  const section = searchPath(scopeWorkshopNavigation(tree, entry).children, entry)
    .filter(node => node.type === 'folder' && node.root).at(-1);
  const actualSources = [];
  function collectSources(nodes) {
    for (const node of nodes) {
      if (node.type === 'folder') collectSources([...(node.index ? [node.index] : []), ...node.children]);
      if (node.type !== 'page') continue;
      const canonical = sharedDocumentationSourceSlugs(node.url.slice(6).split('/')).join('/');
      actualSources.push(canonical);
      assert.ok(sourceUrls.has('/docs/' + canonical), `Missing sidebar document: ${canonical}`);
      if (canonical.includes('/course/') && !canonical.includes('/course/workshops/')) {
        assert.equal(owner, 'audio-annotation', `Annotation course in ${owner}: ${canonical}`);
      }
      for (const [other, chapter] of Object.entries(chapters)) {
        if (canonical.includes('/workshops/' + chapter + '/') || canonical.endsWith('/fields/' + chapter)) assert.equal(owner, other);
      }
    }
  }
  collectSources(section.children);
  if (owner !== 'core' && owner !== 'audio-annotation') {
    assert.ok(actualSources.includes('current/development/course/workshops/' + chapters[owner] + '/architecture'));
    assert.equal(legacyScopeRedirect(['current','development',owner,'course','architecture']),
      '/docs/current/development/' + owner + '/course/workshops/' + chapters[owner] + '/architecture/');
  }
  for (const [other, chapter] of Object.entries(chapters)) {
    const url = contextualDocumentationHref('/docs/current/development/course/workshops/' + chapter + '/architecture', entry);
    assert.equal(getDocumentationScope(url), other);
    assert.equal(getDocumentationScope('/docs/current/workshops/' + other), other);
  }
  for (const page of scopedSourcePages) {
    const [, , version, original, ...tail] = page.url.split('/');
    const alias = [version, original === 'workshops' ? 'guides' : original, owner,
      ...(original === 'workshops' ? [original, ...tail] : tail.length ? tail : ['overview'])];
    const corrected = legacyScopeRedirect(alias);
    if (!corrected) continue;
    const target = corrected.slice(6).split('/').filter(Boolean);
    assert.equal(legacyScopeRedirect(target), undefined, 'Redirect loop: ' + corrected);
    assert.ok(sourceUrls.has('/docs/' + sharedDocumentationSourceSlugs(target).join('/')), 'Broken legacy alias: ' + alias.join('/'));
  }
}
assert.deepEqual(sharedGuideSourceSlugs(['current', 'guides', 'unknown', 'faq']), ['current', 'guides', 'unknown', 'faq']);
assert.equal(JSON.stringify(tree), original, 'Navigation mutated the source tree');
console.log(`通过：${source.getPages().length} 个真实文档页、${aliases.length} 个 API 共享入口、${guideAliases.length} 个指南范围入口、49 组 API 切换、14 个指南选择入口；使用／系统设计全部文章的目录保持稳定，共 ${checks} 次导航检查。`);
