import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Globe } from 'lucide-react';
import { appName, websiteUrl } from './shared';
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <span className="docs-brand"><img className="docs-brand-logo" src="/brand/fpl-logo.png" width={36} height={36} alt="" draggable={false} /><span>{appName}<small>官方文档</small></span></span>,
      url: '/',
    },
    githubUrl: 'https://github.com/future-props-lab',
    links: [{ type: 'icon', icon: <Globe aria-hidden="true" />, label: '官方网站', text: '官方网站', url: websiteUrl, external: true }],
  };
}
