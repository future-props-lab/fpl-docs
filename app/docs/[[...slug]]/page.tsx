import { source } from '@/lib/source';
import { DocsBody, DocsDescription, DocsPage, DocsTitle, MarkdownCopyButton } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import defaultMdxComponents, { createRelativeLink } from 'fumadocs-ui/mdx';
import { DocumentCard } from '@/components/document-card';
import type { ComponentProps } from 'react';
import { DocumentRedirect } from '@/components/document-redirect';
import { apiScopes, contextualApiHref, contextualDocumentationHref, sharedDocumentationSourceSlugs, legacyScopeRedirect } from '@/lib/navigation';
import { getReference } from '@/lib/api/reference';
import { BookOpen, Code2 } from 'lucide-react';
const legacyApiRoot = (slug?: string[]) => slug?.length === 2 && slug[0] === 'current' && slug[1] === 'api';
export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const { slug } = await props.params;
  if (legacyApiRoot(slug)) return <DocumentRedirect href="/docs/current/api/core/" />;
  const redirect = legacyScopeRedirect(slug);
  if (redirect) return <DocumentRedirect href={redirect} />;
  const page = source.getPage(sharedDocumentationSourceSlugs(slug));
  if (!page) notFound();
  const MDX = page.data.body;
  const pathname = `/docs/${slug?.join('/') ?? ''}`;
  const isOperation = slug?.at(-1)?.startsWith('endpoint-') ?? false;
  const operationTitle = isOperation ? page.data.title.match(/^(\S+)\s+(.+)$/) : undefined;
  const reference = isOperation && slug?.[1] === 'api' ? getReference(slug[2], slug[0]) : undefined;
  const operation = reference?.entries.find(entry => entry.id === slug?.at(-1));
  return <DocsPage breadcrumb={{ enabled: !isOperation }} footer={{ enabled: !slug?.includes('api') }} className={isOperation ? 'api-operation-page' : undefined} toc={page.data.toc} full={page.data.full} tableOfContent={{ single: true, style: 'clerk' }}>
    <header className="document-heading">
      <div className="document-title-row">
        <DocsTitle>{operationTitle ? <><span className="api-method" data-method={operationTitle[1]}>{operationTitle[1]}</span>{' '}<code>{operationTitle[2]}</code></> : page.data.title}</DocsTitle>
        <div className={isOperation ? 'api-document-actions' : undefined}>
          {operation && <>
            <a href={contextualApiHref(`/docs/${slug![0]}/api/conventions/`, pathname)}><BookOpen aria-hidden="true" />调用约定</a>
            {operation.source && <a href={operation.source} target="_blank" rel="noreferrer noopener" title={`源码版本 ${reference!.revision}`}><Code2 aria-hidden="true" />查看源码</a>}
          </>}
          <MarkdownCopyButton className="document-copy" markdownUrl={`/llms.mdx${page.url}.md`} />
        </div>
      </div>
      {!isOperation && <DocsDescription className="document-description">{page.data.description}</DocsDescription>}
    </header>
    <DocsBody className={isOperation ? 'api-operation-body' : slug?.includes('course') ? 'architecture-course' : undefined}><MDX components={getMDXComponents({
      a: createRelativeLink(source, page, (props) => <defaultMdxComponents.a {...props}
        href={props.href ? contextualDocumentationHref(props.href, pathname) : undefined} />),
      Card: (props: ComponentProps<typeof DocumentCard>) => <DocumentCard {...props} href={props.href ? contextualDocumentationHref(source.resolveHref(props.href, page), pathname) : undefined} />,
    })} /></DocsBody>
  </DocsPage>;
}
export function generateStaticParams() {
  const pages = source.generateParams();
  const shared = pages.filter(({ slug }) => slug?.length === 3 && slug[1] === 'api' && slug[2] === 'conventions')
    .flatMap(({ slug }) => apiScopes.filter(([owner]) => owner !== 'core')
      .map(([owner]) => ({ slug: [slug[0], 'api', owner, 'conventions'] })));
  const scoped = pages.filter(({ slug }) => ['guides', 'workshops', 'development'].includes(slug?.[1] ?? ''))
    .flatMap(({ slug }) => apiScopes.map(([owner]) => ({
      slug: [slug[0], slug[1] === 'workshops' ? 'guides' : slug[1], owner,
        ...(slug[1] === 'workshops' ? slug.slice(1) : slug.length > 2 ? slug.slice(2) : ['overview'])],
    })));
  return [...pages, ...shared, ...scoped, { slug: ['current', 'api'] }];
}
export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const { slug } = await props.params;
  if (legacyApiRoot(slug)) return { title: 'FPL Core API' };
  const target = legacyScopeRedirect(slug);
  const page = source.getPage(sharedDocumentationSourceSlugs(target ? target.slice(6).split('/').filter(Boolean) : slug));
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description };
}
