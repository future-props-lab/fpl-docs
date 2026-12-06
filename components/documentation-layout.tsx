'use client';

import { ApiSidebarTooltip } from './api-sidebar-tooltip';
import { apiSummaries } from '@/lib/api/summaries';
import { DocumentationHeader } from './documentation-header';
import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { DocsLayout, type DocsLayoutProps } from 'fumadocs-ui/layouts/docs';
import { scopeWorkshopNavigation } from '@/lib/navigation';
import type { Node, Root } from 'fumadocs-core/page-tree';

// Keep the native sidebar links, active state and drawer behavior; only format labels.
function formatApiSidebar(tree: Root): Root {
  function visit(node: Node): Node {
    if (node.type === 'folder') return { ...node, children: node.children.map(visit) };
    if (node.type !== 'page' || !node.url.includes('/api/') || typeof node.name !== 'string') return node;
    const match = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|TRACE) (\/.*)$/.exec(node.name);
    if (!match) return node;
    const [, method, path] = match;
    const owner = node.url.split('/api/')[1]?.split('/')[0] ?? 'core';
    const fullPath = owner === 'core' ? `/v1${path}` : `/v1/${owner}${path}`;
    const summary = apiSummaries[owner]?.[`${method} ${fullPath}`];
    return { ...node, name: <span className="api-sidebar-label" data-full-path={`${method} ${fullPath}`}>
      <span className="api-sidebar-method" data-method={method}>{method}</span>{' '}
      <span className="api-sidebar-path">{path}</span>
      {summary && <span className="api-sidebar-summary">{summary}</span>}
    </span> };

  }
  return { ...tree, children: tree.children.map(visit) };
}

export function DocumentationLayout({ tree, ...props }: DocsLayoutProps) {
  const pathname = usePathname();
  const navigation = useMemo(() => ({
    ...formatApiSidebar(scopeWorkshopNavigation(tree, pathname)),
    // Fumadocs caches tree context by ID; a scoped tree must change with the route.
    $id: `${tree.$id ?? 'docs'}:${pathname}`,
  }), [tree, pathname]);
  return <><ApiSidebarTooltip key={pathname} /><DocsLayout tree={navigation} {...props} tabs={false}
    containerProps={{ ...props.containerProps, style: {
      ...props.containerProps?.style,
      gridTemplate: '"sidebar sidebar header header header" "sidebar sidebar toc-popover toc toc" "sidebar sidebar main toc toc" 1fr / minmax(0, 1fr) var(--fd-sidebar-col) minmax(0, calc(var(--fd-layout-width,97rem) - var(--fd-sidebar-width) - var(--fd-toc-width))) var(--fd-toc-width) minmax(0, 1fr)',
    } }}
    slots={{ ...props.slots, header: DocumentationHeader }} /></>;
}
