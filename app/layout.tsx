import type { Metadata } from 'next';
import { Provider } from '@/components/provider';
import './global.css';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_DOCS_URL || 'http://localhost:4322'),
  title: { default: '官方文档 · 未来道具研究所', template: '%s · FPL 文档' },
  description: '未来道具研究所官方文档：应用使用、项目工作流、开发接入与 API 参考。',
  icons: { icon: { url: '/brand/fpl-logo.png', type: 'image/png' } },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning><body className="flex flex-col min-h-screen"><Provider>{children}</Provider></body></html>;
}
