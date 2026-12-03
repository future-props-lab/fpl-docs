import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { organizeDocumentationTree } from '@/lib/navigation';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout tree={organizeDocumentationTree(source.getPageTree())} tabMode="top" {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
