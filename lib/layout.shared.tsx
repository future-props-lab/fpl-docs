import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, websiteUrl } from './shared';
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <span className="docs-brand"><img src="/favicon.svg" width={27} height={27} alt="" /><span>{appName}<small>官方文档</small></span></span>,
      url: '/',
    },
    githubUrl: 'https://github.com/future-props-lab',
    links: [{ text: '官方网站', url: websiteUrl, external: true }],
  };
}
