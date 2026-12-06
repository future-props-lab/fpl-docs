import type { Folder, Node, Root } from 'fumadocs-core/page-tree';
import { findPath } from 'fumadocs-core/page-tree';

export const apiScopes = [
  ['core', 'FPL Core'], ['thought-workshop', '思绪工坊'],
  ['visual-workshop', '视觉创作工坊'], ['video-editor', '视频剪辑工坊'],
  ['presentation-workshop', '演示工坊'], ['galgame-workshop', 'Galgame 工坊'],
  ['audio-annotation', '录音标注工坊'],
] as const;

export const documentationScopes = apiScopes;
export type DocumentationScope = typeof documentationScopes[number][0];
export type DocumentationSection = 'guides' | 'development' | 'api';
export const sharedGuidePages = ['quick-start', 'faq', 'workflows'] as const;

const workshopChapters = {
  'thought-workshop': 'thought', 'visual-workshop': 'visual', 'video-editor': 'video',
  'presentation-workshop': 'presentation', 'galgame-workshop': 'galgame', 'audio-annotation': 'annotation',
} as const;

export function getDocumentationSection(pathname: string): DocumentationSection | undefined {
  const section = pathname.split('/')[3];
  if (section === 'workshops') return 'guides';
  if (section === 'guides' || section === 'development' || section === 'api') return section;
}

export function getDocumentationScope(pathname: string): DocumentationScope {
  const url = pathname.replace(/\/$/, '');
  const section = getDocumentationSection(url);
  if (section === 'api') return getApiScope(url);
  if (section === 'guides' || section === 'development') {
    const segments = url.split('/').filter(Boolean);
    if (segments.length >= 5 && apiScopes.some(([id]) => id === segments[3])) {
      return segments[3] as DocumentationScope;
    }
  }
  // Public entry points default to Core. Internal links carry the explicit
  // selection, independently of the article being read.
  return 'core';
}

// Published URLs are the selection state, including on refresh and browser back.
export function documentationScopeHref(pathname: string, section: DocumentationSection, scope: DocumentationScope) {
  const base = `/docs/${pathname.split('/')[2] ?? 'current'}`;
  if (section === 'api') return `${base}/api/${scope}/`;
  const href = section === 'guides' ? (scope === 'core'
    ? `${base}/guides/core/` : `${base}/workshops/${scope}/`) :
    scope === 'core'
      ? `${base}/development/course/introduction/`
      : `${base}/development/course/workshops/${workshopChapters[scope]}/`;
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
  return `/docs/${version}/${targetSection}/${scope}/${targetTail.join('/')}${trailing}${suffix}`;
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
      /\/api\/(core|thought-workshop|visual-workshop|video-editor|presentation-workshop|galgame-workshop|audio-annotation)\/?$/.test(item.url));
    if (apiOverview?.type === 'page') {
      return { ...node, index: apiOverview, children: children.filter(item => item !== apiOverview) };
    }
    const workshopOverview = children.find((item) =>
      item.type === 'page' && /\/course\/workshops\/(thought|visual|video|presentation|galgame|annotation)\/?$/.test(item.url));
    if (workshopOverview?.type === 'page') {
      return { ...node, index: workshopOverview, children: children.filter((item) => item !== workshopOverview) };
    }
    if (node.name === '开发指南') {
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
        ...[...sharedGuidePages, ...(owner === 'core' ? [] : ['core'])].flatMap(slug => node.children.filter(item =>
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
    if (node.name === '开发指南') {
      const workshops = node.children.find((item) => item.type === 'folder' &&
        /\/course\/workshops\/?$/.test(item.index?.url ?? ''));
      if (workshops?.type === 'folder') {
        const activeSlug = owner !== 'core' ? workshopChapters[owner] : undefined;
        const active = workshops.children.find((item) => item.type === 'folder' && item.index &&
          item.index.url.replace(/\/$/, '').split('/').at(-1) === activeSlug);
        const common = node.children.filter(item => item !== workshops &&
          !(item.type === 'page' && /\/course\/?$/.test(item.url)));
        const base = workshops.index?.url.replace(/\/$/, '');
        const references = base ? ['shared-data', 'sources', 'fields/assets', 'fields/rendering', 'fields/dispatch']
          .flatMap(slug => { const page = sourcePage(`${base}/${slug}`); return page ? [page] : []; }) : [];
        if (active?.type === 'folder' && active.index && workshops.index) {
          return contextualize({ ...node, children: [
            navigationPage('返回目录', workshops.index.url.replace(/\/workshops\/?$/, '/')),
            { ...active.index, name: '工坊概览' },
            ...active.children.map((item) => item.type === 'page' && typeof item.name === 'string'
              ? { ...item, name: item.name.replace(/^[^：]+：/, '') } : item),
            navigationPage('字段参考', workshops.index.url.replace(/\/$/, '') + '/fields/' + activeSlug),
            { type: 'folder', name: '公共章节', $id: `${node.$id}:common`, children: common },
            { type: 'folder', name: '公共参考', $id: `${node.$id}:references`, children: references },
          ] });
        }
        if (owner === 'core') {
          return contextualize({ ...node, children: [...common,
            { type: 'folder', name: '公共参考', $id: `${node.$id}:references`, children: references },
          ] });
        }
        return { ...node, children: node.children.map((item) => item === workshops ? {
          ...workshops,
          children: workshops.children.map((child) => child.type === 'folder' && child.index ? child.index : child),
        } : item) };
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
  const sectionName = { guides: '使用指南', development: '开发指南', api: 'API 参考' }[getDocumentationSection(pathname) ?? 'guides'];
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
