import assert from 'node:assert/strict';
import { searchPath } from 'fumadocs-core/breadcrumb';
import { getLayoutTabs, isLayoutTabActive } from 'fumadocs-ui/layouts/shared';
import { apiScopes, getApiScope, contextualApiHref, sharedApiSourceSlugs, scopeWorkshopNavigation,
  documentationScopes, documentationScopeHref, getDocumentationScope, contextualGuideHref,
  sharedGuideSourceSlugs, sharedGuidePages, sharedDocumentationSourceSlugs,
  scopedDocumentationHref, getDocumentationSection, contextualDocumentationHref } from '../lib/navigation.ts';
import { loadNavigationSource } from './navigation-source.mjs';

const source = await loadNavigationSource();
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
  const section = /\/api(?:\/|$)/.test(url) ? 'API 参考' : /\/development(?:\/|$)/.test(url) ? '开发指南' :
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
    assert.equal(getDocumentationScope(url), owner, `Article changes selected scope: ${url}`);
    assert.equal(JSON.stringify(directory(url)), baseline, `Article rearranges directory: ${url}`);
    const canonical = `/docs/${sharedDocumentationSourceSlugs(url.slice('/docs/'.length).split('/')).join('/')}`;
    assert.equal(canonical, page.url, `Wrong source for scoped article: ${url}`);
    assert.equal(scopedDocumentationHref(url, owner), url, `Scoped article is not idempotent: ${url}`);
    inspect(url);
  }
}
assert.deepEqual(sharedGuideSourceSlugs(['current', 'guides', 'unknown', 'faq']), ['current', 'guides', 'unknown', 'faq']);
assert.equal(JSON.stringify(tree), original, 'Navigation mutated the source tree');
console.log(`通过：${source.getPages().length} 个真实文档页、${aliases.length} 个 API 共享入口、${guideAliases.length} 个指南范围入口、49 组 API 切换、14 个指南选择入口；使用／开发指南全部文章的目录保持稳定，共 ${checks} 次导航检查。`);
