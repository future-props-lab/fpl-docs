'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SidebarIcon } from 'lucide-react';
import { useDocsLayout } from 'fumadocs-ui/layouts/docs';
import { getLayoutTabs, isLayoutTabActive } from 'fumadocs-ui/layouts/shared';
import { useTreeContext, useTreePath } from 'fumadocs-ui/contexts/tree';
import { SidebarTabsDropdown } from 'fumadocs-ui/components/sidebar/tabs/dropdown';
import { ApiScopeSelect } from './api-scope-select';
import { ApiBaseUrlInput } from './api-base-url';
import { DocumentationScopeSelect } from './documentation-scope-select';
import { documentationScopeHref, getDocumentationScope, getDocumentationSection } from '@/lib/navigation';

export function DocumentationHeader() {
  const pathname = usePathname();
  const { full } = useTreeContext();
  const path = useTreePath();
  const { slots } = useDocsLayout();
  const tabs = getLayoutTabs(full);
  const versions = tabs.filter(tab => tab.$folder?.root === 'version');
  const version = versions.find(tab => isLayoutTabActive(tab, path, pathname)) ?? versions[0];
  const sections = tabs.filter(tab => tab.$folder?.root === true &&
    (!version || tab.url.startsWith(version.url.replace(/\/$/, '') + '/')));

  return <header className="documentation-header" data-api={pathname.includes('/api/') || undefined}>
    <div className="documentation-header-bar">
    <div className="documentation-mobile-actions">
      {slots.navTitle && <slots.navTitle />}
      <div className="documentation-mobile-buttons">
        {slots.searchTrigger && <slots.searchTrigger.sm hideIfDisabled />}
        <slots.sidebar.trigger aria-label="打开侧栏"><SidebarIcon size={20} /></slots.sidebar.trigger>
      </div>
    </div>
    <div className="documentation-navigation">
      <nav aria-label="文档栏目" className="documentation-sections">
        {sections.map(tab => <Link key={tab.url} href={getDocumentationSection(tab.url)
          ? documentationScopeHref(tab.url, getDocumentationSection(tab.url)!, getDocumentationScope(pathname)) : tab.url}
          aria-current={isLayoutTabActive(tab, path, pathname) ? 'page' : undefined}>{tab.title}</Link>)}
      </nav>
      <ApiBaseUrlInput />
      <div className="documentation-switches">
        <DocumentationScopeSelect pathname={pathname} />
        <SidebarTabsDropdown options={versions.map(item => ({ ...item, props: { ...item.props, className: 'docs-menu-item', 'aria-current': item === version ? 'page' as const : undefined } }))} aria-label="切换文档版本" />
        <ApiScopeSelect pathname={pathname} />
      </div>
    </div>
    </div>
  </header>;
}
