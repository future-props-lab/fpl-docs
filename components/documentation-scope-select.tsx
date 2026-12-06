'use client';

import { SidebarTabsDropdown } from 'fumadocs-ui/components/sidebar/tabs/dropdown';
import { documentationScopes, documentationScopeHref, getDocumentationScope, getDocumentationSection } from '@/lib/navigation';

export function DocumentationScopeSelect({ pathname }: { pathname: string }) {
  const section = getDocumentationSection(pathname);
  if (!section || section === 'api') return null;
  const active = getDocumentationScope(pathname);
  const options = documentationScopes.map(([id, title]) => ({
    title,
    url: documentationScopeHref(pathname, section, id),
    urls: new Set(active === id ? [pathname.replace(/\/$/, '')] : []),
    props: { className: 'docs-menu-item', 'aria-current': active === id ? 'page' as const : undefined },
  }));
  return <div className="documentation-scope-select">
    <SidebarTabsDropdown options={options} aria-label="切换工坊或 Core" />
  </div>;
}
