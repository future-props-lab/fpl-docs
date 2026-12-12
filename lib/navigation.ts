import type { Folder, Node, Root } from 'fumadocs-core/page-tree';
import { findPath } from 'fumadocs-core/page-tree';

const workshops = [
  ['thought-workshop', '思绪工坊', 'thought'],
  ['visual-workshop', '视觉创作工坊', 'visual'],
  ['video-editor', '视频剪辑工坊', 'video'],
  ['presentation-workshop', '演示工坊', 'presentation'],
  ['galgame-workshop', 'Galgame 工坊', 'galgame'],
  ['audio-annotation', '录音标注工坊', 'annotation'],
] as const;

export const apiScopes = [
  ['core', 'FPL Core'],
  ...workshops.map(([id, title]) => [id, title] as const),
] as const;

export const documentationScopes = apiScopes;
export type DocumentationScope = typeof documentationScopes[number][0];
export type DocumentationSection = 'guides' | 'development' | 'api';
export const sharedGuidePages = ['quick-start', 'faq', 'workflows'] as const;

function workshopChapter(id: Exclude<DocumentationScope, 'core'>) {
  return workshops.find(([owner]) => owner === id)![2];
}

function chapterOwner(slug?: string) {
  return workshops.find(([, , chapter]) => chapter === slug)?.[0];
}

// Only the original course uses the annotation project as its running example.
// Keep numbered bookmarks and current chapters explicit so new chapters cannot
// silently inherit this ownership or its legacy redirect rules.
const annotationChapters = new Set([
  '01-system', '02-runtime', '03-code', '04-identity', '05-api', '06-database',
  '07-annotation-schema', '08-editing', '09-tasks', '10-resources-engines', '12-walkthrough',
  'introduction', 'structure', 'architecture', 'startup', 'requests', 'storage', 'editing',
  'identity', 'tasks', 'resources', 'practice', 'schema-reference', 'source-baseline',
]);

export function getDocumentationSection(pathname: string): DocumentationSection | undefined {
  const section = pathname.split('/')[3];
  if (section === 'workshops') return 'guides';
  if (section === 'guides' || section === 'development' || section === 'api') return section;
}

export function getDocumentationScope(pathname: string): DocumentationScope {
  const url = pathname.split(/[?#]/)[0].replace(/\/$/, '');
  if (getDocumentationSection(url) === 'api') return getApiScope(url);
  const slug = url.slice('/docs/'.length).split('/');
  const canonical = sharedDocumentationSourceSlugs(slug)!;
  const selected = apiScopes.find(([id]) => slug.length >= 4 && slug[2] === id)?.[0];
  return articleOwner(canonical) ?? selected ?? 'core';
}

function articleOwner([, section, chapter, part, detail, field]: string[]): DocumentationScope | undefined {
  const productId = (value?: string) => apiScopes.find(([id]) => id === value)?.[0];
  if (section === 'workshops') return productId(chapter);
  if (section === 'guides' && chapter === 'core') return 'core';
  if (section !== 'development') return;
  if (chapter === 'design') return productId(part);
  if (chapter === 'course') {
    if (part === 'workshops') {
      const slug = detail === 'fields' ? field : detail;
      return chapterOwner(slug);
    }
    if (annotationChapters.has(part)) return 'audio-annotation';
    return;
  }
  if (chapter === 'application-components') return 'visual-workshop';
  if (['core-components', 'model-architecture', 'resources-and-tasks', 'frontend-components'].includes(chapter)) return 'core';
  if (chapter?.endsWith('-components')) return chapterOwner(chapter.slice(0, -'-components'.length));
}

// Published URLs are the selection state, including on refresh and browser back.
export function documentationScopeHref(pathname: string, section: DocumentationSection, scope: DocumentationScope) {
  const base = `/docs/${pathname.split('/')[2] ?? 'current'}`;
  if (section === 'api') return `${base}/api/${scope}/`;
  const href = section === 'guides' ? (scope === 'core'
    ? `${base}/guides/core/` : `${base}/workshops/${scope}/`) :
    scope === 'core' || scope === 'audio-annotation'
      ? `${base}/development/design/${scope}/`
      : `${base}/development/course/workshops/${workshopChapter(scope)}/`;
  return scopedDocumentationHref(href, scope);
}

export function getApiScope(pathname: string) {
  const section = pathname.split('/api/')[1]?.split('/')[0];
  return apiScopes.find(([id]) => id === section)?.[0] ?? 'core';
}

// Shared content has a stable address inside each workshop. Its URL carries the
// navigation context, so refresh, new tabs and browser history agree.
export function contextualApiHref(href: string, pathname: string) {
  const owner = getApiScope(pathname);
  if (owner === 'core') return href;
  return href.replace(/^(\/docs\/[^/]+\/api)\/conventions(?=\/|#|\?|$)/, `$1/${owner}/conventions`);
}

export function sharedApiSourceSlugs(slug?: string[]) {
  return slug?.length === 4 && slug[1] === 'api' && slug[3] === 'conventions' &&
    apiScopes.some(([owner]) => owner === slug[2] && owner !== 'core')
    ? [slug[0], 'api', 'conventions'] : slug;
}

// A public guide can be read inside a selected workshop/Core. Keep this context
// in its address so sidebar, prose links, reload and history use the same scope.
export function contextualGuideHref(href: string, pathname: string) {
  return getDocumentationSection(href) === 'guides'
    ? scopedDocumentationHref(href, getDocumentationScope(pathname)) : href;
}

export function sharedGuideSourceSlugs(slug?: string[]) {
  if (!slug || slug.length < 4 || slug[1] !== 'guides' || !apiScopes.some(([id]) => id === slug[2])) return slug;
  const tail = slug.slice(3);
  if (tail[0] === 'workshops') return [slug[0], ...tail];
  return [slug[0], 'guides', ...(tail.length === 1 && tail[0] === 'overview' ? [] : tail)];
}

export function sharedDevelopmentSourceSlugs(slug?: string[]) {
  if (!slug || slug.length < 4 || slug[1] !== 'development' || !apiScopes.some(([id]) => id === slug[2])) return slug;
  const tail = slug.slice(3);
  return [slug[0], 'development', ...(tail.length === 1 && tail[0] === 'overview' ? [] : tail)];
}

export function sharedDocumentationSourceSlugs(slug?: string[]) {
  return sharedApiSourceSlugs(sharedDevelopmentSourceSlugs(sharedGuideSourceSlugs(slug)));
}

// Filter state belongs to the URL, independently of which article is open.
// Static aliases reuse canonical content instead of duplicating MDX files.
export function scopedDocumentationHref(href: string, scope: DocumentationScope): string {
  if (!/^\/docs\/[^/]+\/(guides|workshops|development)(?:\/|[?#]|$)/.test(href)) return href;
  const [, path, suffix] = href.match(/^([^?#]+)(.*)$/)!;
  const slug = sharedDocumentationSourceSlugs(path.slice('/docs/'.length).split('/').filter(Boolean))!;
  const [version, section, ...tail] = slug;
  const trailing = path.endsWith('/') ? '/' : '';
  const targetSection = section === 'workshops' ? 'guides' : section;
  const targetTail = section === 'workshops' ? ['workshops', ...tail] : tail.length ? tail : ['overview'];
  const owner = articleOwner(slug) ?? scope;
  return `/docs/${version}/${targetSection}/${owner}/${targetTail.join('/')}${trailing}${suffix}`;
}

// Old scope aliases were published for every combination of article and product.
// Generic course bookmarks open the selected product's corresponding chapter.
export function legacyScopeRedirect(slug?: string[]) {
  if (!slug || slug.length < 4 || !['guides', 'development'].includes(slug[1])) return;
  const owner = apiScopes.find(([id]) => id === slug[2])?.[0];
  if (!owner) return;
  const canonical = sharedDocumentationSourceSlugs(slug)!;
  const target = articleOwner(canonical);
  if (!target || target === owner) return;
  const [version, section, chapter, topic] = canonical;
  if (section === 'development' && chapter === 'course' && topic !== 'workshops' && owner !== 'audio-annotation') {
    const base = `/docs/${version}/development`;
    if (owner === 'core') {
      const page = topic === 'identity' ? '/access/identity' : topic === 'tasks' ? '/collaboration/queue'
        : topic === 'storage' || topic === 'schema-reference' ? '/data/tables' : '';
      return scopedDocumentationHref(`${base}/design/core${page}/`, owner);
    }
    const page = ({ structure: 'architecture', architecture: 'architecture', startup: 'architecture',
      requests: 'editing', editing: 'editing', storage: 'data', 'schema-reference': 'data',
      identity: 'access', tasks: 'runtime', resources: 'runtime' } as Record<string, string>)[topic];
    return scopedDocumentationHref(`${base}/course/workshops/${workshopChapter(owner)}/${page ? page + '/' : ''}`, owner);
  }
  return scopedDocumentationHref('/docs/' + canonical.join('/') + '/', target);
}

export function contextualDocumentationHref(href: string, pathname: string) {
  return scopedDocumentationHref(contextualApiHref(href, pathname), getDocumentationScope(pathname));
}

// Fumadocs matches page-tree URLs against a pathname without a trailing slash.
// Keep synthetic navigation entries in the same form as source-loader pages.
function navigationPage(name: string, url: string): Node {
  return { type: 'page', name, url: url.replace(/\/$/, '') || '/' };
}

// Keep published workshop URLs while presenting them inside the user guide.
// Apply the same grouping to each version without mutating the source tree.
export function organizeDocumentationTree(tree: Root): Root {
  function visit(node: Node): Node {
    if (node.type !== 'folder') return node;
    let children = node.children.map(visit);
    if (node.name === 'API 参考') {
      const core = children.find(item => item.type === 'folder' && /\/api\/core\/?$/.test(item.index?.url ?? ''));
      return { ...node, index: core?.type === 'folder' ? core.index : node.index, children };
    }
    const apiOverview = children.find(item => item.type === 'page' &&
      apiScopes.some(([id]) => item.url.replace(/\/$/, '').endsWith('/api/' + id)));
    if (apiOverview?.type === 'page') {
      return { ...node, index: apiOverview, children: children.filter(item => item !== apiOverview) };
    }
    const designOverview = children.find(item => item.type === 'page' &&
      /\/development\/design\/(core|audio-annotation)\/?$/.test(item.url));
    if (designOverview?.type === 'page') {
      return { ...node, index: designOverview, children: children.filter(item => item !== designOverview) };
    }
    const workshopOverview = children.find((item) =>
      item.type === 'page' && workshops.some(([, , slug]) => item.url.replace(/\/$/, '').endsWith('/course/workshops/' + slug)));
    if (workshopOverview?.type === 'page') {
      return { ...node, index: workshopOverview, children: children.filter((item) => item !== workshopOverview) };
    }
    if (node.name === '系统设计') {
      // Show the reading sequence directly; the section tab opens its first page.
      children = children.flatMap((child) =>
        child.type === 'folder' && child.children.some((item) =>
          item.type === 'page' && /\/development\/course\/introduction\/?$/.test(item.url))
          ? child.children : [child]);
      const introduction = children.find((item) =>
        item.type === 'page' && /\/course\/introduction\/?$/.test(item.url));
      return { ...node, index: introduction?.type === 'page' ? introduction : node.index, children };
    }
    const sectionOverview = children.find((item) =>
      item.type === 'page' && /\/course\/(storage|workshops)\/?$/.test(item.url));
    if (sectionOverview?.type === 'page') {
      return { ...node, index: sectionOverview, children: children.filter((item) => item !== sectionOverview) };
    }
    if (node.root !== 'version') return { ...node, children };
    const guides = children.find((child): child is Folder => child.type === 'folder' && child.name === '使用指南');
    const products = children.find((child): child is Folder => child.type === 'folder' && child.name === '产品指南');
    if (!guides || !products) return { ...node, children };
    const workflow = guides.children.filter((item) => item.type === 'page' && /\/workflows\/?$/.test(item.url));
    return {
      ...node,
      children: children.filter((child) => child !== products).map((child) => child === guides ? {
        ...guides,
        children: [
          ...guides.children.filter((item) => !workflow.includes(item)),
          products,
          ...(workflow.length ? [{ type: 'separator' as const, name: '项目工作流' }, ...workflow] : []),
        ],
      } : child),
    };
  }
  return { ...tree, children: tree.children.map(visit) };
}

// Keep the complete source tree for breadcrumbs/search, but scope the visible
// development navigation to a workshop when the reader enters its pages.
export function scopeWorkshopNavigation(tree: Root, pathname: string): Root {
  const owner = getDocumentationScope(pathname);
  function contextualize(node: Node): Node {
    if (node.type === 'page') return { ...node, url: scopedDocumentationHref(node.url, owner) };
    if (node.type === 'folder') return { ...node,
      index: node.index ? { ...node.index, url: scopedDocumentationHref(node.index.url, owner) } : undefined,
      children: node.children.map(contextualize),
    };
    return node;
  }
  function sourcePage(url: string) {
    const matches = (node: Node) => node.type === 'page' && node.url === url;
    const page = (findPath(tree.children, matches) ?? findPath(tree.fallback?.children ?? [], matches))?.at(-1);
    return page?.type === 'page' ? page : undefined;
  }
  function visit(node: Node): Node {
    if (node.type !== 'folder') return node;
    if (node.name === '使用指南' && getDocumentationSection(pathname) === 'guides') {
      const base = `/docs/${pathname.split('/')[2]}`;
      return contextualize({ ...node, children: [
        navigationPage('使用指南总览', `${base}/guides/`),
        navigationPage(apiScopes.find(([id]) => id === owner)![1], documentationScopeHref(pathname, 'guides', owner)),
        { type: 'separator', name: '开始使用' },
        ...sharedGuidePages.flatMap(slug => node.children.filter(item =>
          item.type === 'page' && item.url.replace(/\/$/, '').endsWith(`/guides/${slug}`))),
      ] });
    }
    if (node.name === 'API 参考') {
      const owner = getApiScope(pathname);
      const active = node.children.find(item => item.type === 'folder' &&
        item.index?.url.replace(/\/$/, '').endsWith(`/api/${owner}`));
      if (active?.type === 'folder' && active.index) {
        const apiRoot = active.index.url.replace(new RegExp(`/${owner}/?$`), '/');
        // Older reference pages remain searchable; retain their tree membership
        // when visited without adding another directory to the normal sidebar.
        const currentReference = node.children.find(item => item.type === 'page' &&
          item.url === pathname.replace(/\/$/, '') &&
          !/\/(conventions|core-tasks|connectors)$/.test(item.url));
        return { ...node, children: [
          { ...active.index, name: active.name },
          ...(currentReference ? [currentReference] : []),
          navigationPage('调用、修订与错误', contextualApiHref(`${apiRoot}conventions/`, pathname)),
          ...(owner === 'core' ? [
            navigationPage('任务与资源调用流程', `${apiRoot}core-tasks/`),
            navigationPage('DSH 连接器', `${apiRoot}connectors/`),
          ] : []),
          ...active.children.filter(item => item.type !== 'page' || item.url !== active.index?.url).map(item =>
            item.type === 'folder' ? { ...item, children: item.children.map(child =>
              child.type === 'page' && typeof child.name === 'string' ? {
                ...child, name: child.name.replace(owner === 'core' ? ' /v1/' : ` /v1/${owner}/`, ' /'),
              } : child) } : item),
        ] };
      }
      return { ...node, children: node.children.filter(item => item.type === 'page') };
    }
    if (node.name === '系统设计' && getDocumentationSection(pathname) === 'development') {
      const workshops = node.children.find((item) => item.type === 'folder' &&
        /\/course\/workshops\/?$/.test(item.index?.url ?? ''));
      if (workshops?.type === 'folder') {
        const activeSlug = owner !== 'core' ? workshopChapter(owner) : undefined;
        const active = workshops.children.find((item) => item.type === 'folder' && item.index &&
          item.index.url.replace(/\/$/, '').split('/').at(-1) === activeSlug);
        const common = node.children.filter(item => item !== workshops &&
          !(item.type === 'page' && /\/course\/?$/.test(item.url)));
        const base = workshops.index?.url.replace(/\/$/, '');
        const design = node.children.find(item => item.type === 'folder' && item.name === '功能设计');
        const product = design?.type === 'folder' ? design.children.find(item =>
          item.type === 'folder' && item.index?.url.endsWith('/' + owner)) : undefined;
        const legacy = common.filter(item => item !== design);
        const references = base ? ['shared-data', 'sources'].flatMap(slug => {
          const page = sourcePage(base + '/' + slug);
          return page ? [page] : [];
        }) : [];
        const group = (name: string, children: Node[]): Folder => ({
          type: 'folder', name, $id: node.$id + ':' + name, defaultOpen: false, children,
        });
        if (product?.type === 'folder' && product.index) {
          return contextualize({ ...node, index: product.index, children: [
            { ...product.index, name: '系统总览' }, ...product.children.filter(item =>
              item.type !== 'page' || item.url !== product.index?.url),
            group('开发与维护', [...(owner === 'audio-annotation' ? legacy : []), ...references]),
          ] });
        }
        if (active?.type === 'folder' && active.index && base) {
          const pages = (suffix: string) => active.children.filter(item =>
            item.type === 'page' && item.url.endsWith('/' + suffix));
          return contextualize({ ...node, index: active.index, children: [
            { ...active.index, name: '系统总览' },
            group('界面功能', pages('editing')), group('应用集成', [navigationPage('工坊 API 参考', `/docs/${pathname.split('/')[2]}/api/${owner}`)]),
            group('数据设计', [...pages('data'), navigationPage('字段参考', base + '/fields/' + activeSlug)]),
            group('协作与调度', pages('runtime')),
            group('鉴权与隔离', pages('access')),
            group('开发与维护', [...pages('architecture'), ...references]),
          ] });
        }
      }
    }
    return { ...node, children: node.children.map(visit) };
  }
  const scoped = { ...tree, children: tree.children.map(visit) };
  const url = pathname.replace(/\/$/, '');
  const matches = (node: Node) => node.type === 'page' && node.url === url;
  if (findPath(scoped.children, matches)) return scoped;

  // Keep off-directory articles in the section index, which participates in
  // breadcrumbs/tree matching without inserting a new visible sidebar row.
  const slug = sharedDocumentationSourceSlugs(url.slice('/docs/'.length).split('/'));
  const page = sourcePage(`/docs/${slug?.join('/')}`);
  if (page?.type !== 'page' || !page.$ref) return scoped;
  const sectionName = { guides: '使用指南', development: '系统设计', api: 'API 参考' }[getDocumentationSection(pathname) ?? 'guides'];
  const version = pathname.split('/')[2];
  let section: Folder | undefined;
  function findSection(nodes: Node[]) {
    for (const node of nodes) if (node.type === 'folder') {
      if (node.root === true && node.name === sectionName && node.$ref?.folder?.startsWith(version + '/')) section = node;
      findSection(node.children);
    }
  }
  findSection(scoped.children);
  function attach(node: Node): Node {
    if (node.type !== 'folder') return node;
    return node === section ? { ...node, index: { ...page!, url } } : { ...node, children: node.children.map(attach) };
  }
  return { ...scoped, children: scoped.children.map(attach) };
}
