'use client';

import { SidebarTabsDropdown } from 'fumadocs-ui/components/sidebar/tabs/dropdown';
import { apiScopes, getApiScope } from '@/lib/navigation';

export function ApiScopeSelect({ pathname }: { pathname: string }) {
  const segments = pathname.split('/').filter(Boolean);
  const apiIndex = segments.indexOf('api');
  if (apiIndex < 0) return null;
  const base = `/${segments.slice(0, apiIndex + 1).join('/')}`;
  const active = getApiScope(pathname);
  const options = apiScopes.map(([id, title]) => ({
    title,
    url: `${base}/${id ? `${id}/` : ''}`,
    urls: new Set(active === id ? [pathname, pathname.replace(/\/$/, '')] : []),
    props: { className: 'docs-menu-item', 'aria-current': active === id ? 'page' as const : undefined },
  }));
  return <div className="api-scope-select">
    <SidebarTabsDropdown options={options} aria-label="切换 API 提供方" />
  </div>;
}
