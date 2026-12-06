import defaultMdxComponents from 'fumadocs-ui/mdx';
import { ArchitectureDiagram } from './architecture-diagram';
import type { MDXComponents } from 'mdx/types';
import type { ComponentProps } from 'react';
import { Tabs, Tab } from 'fumadocs-ui/components/tabs';
import { Steps, Step } from 'fumadocs-ui/components/steps';
import { Files, Folder, File } from 'fumadocs-ui/components/files';
import { Accordions, Accordion } from 'fumadocs-ui/components/accordion';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import { OpenApiOperation } from './openapi-operation';
import { ApiEndpoint } from './api-endpoint';
import { DocumentCard } from './document-card';
import { Mermaid } from './mermaid';
import { DocumentNote } from './document-note';
import { Callout } from 'fumadocs-ui/components/callout';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ArchitectureDiagram,
    Mermaid,
    DocumentNote,
    Callout: (props: ComponentProps<typeof Callout>) => <Callout {...props} className={`document-callout ${props.className ?? ''}`} />,
    Tabs: (props: ComponentProps<typeof Tabs>) => <Tabs {...props} className={`content-tabs ${props.className ?? ''}`} />,
    Tab, Steps, Step, Files, Folder, File,
    Accordions: (props: ComponentProps<typeof Accordions>) => <Accordions {...props} className={`document-accordions ${props.className ?? ''}`} />,
    Accordion, TypeTable, ApiEndpoint, OpenApiOperation,
    Card: DocumentCard,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
