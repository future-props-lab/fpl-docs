'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useServer } from 'fumadocs-openapi';
import { getApiScope } from '@/lib/navigation';
import { defaultBaseUrl, useApiBaseUrl } from './api-base-url';
import { multipartExamples } from './api-multipart-examples';
import { createOpenAPIPageBase } from 'fumadocs-openapi/ui/base';
import { createShikiHighlighter } from 'fumadocs-core/highlight/shiki';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import githubLight from 'shiki/themes/github-light.mjs';
import githubDark from 'shiki/themes/github-dark.mjs';
import json from 'shiki/langs/json.mjs';
import bash from 'shiki/langs/bash.mjs';
import javascriptGrammar from 'shiki/langs/javascript.mjs';
import pythonGrammar from 'shiki/langs/python.mjs';
const highlighter = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  themes: [githubLight, githubDark],
  langs: [json, bash, javascriptGrammar, pythonGrammar],
});
import { createCodeUsageGeneratorRegistry } from 'fumadocs-openapi/requests/generators';
import { curl } from 'fumadocs-openapi/requests/generators/curl';
import { javascript } from 'fumadocs-openapi/requests/generators/javascript';
import { python } from 'fumadocs-openapi/requests/generators/python';
const codeUsages = createCodeUsageGeneratorRegistry();
function SyncBaseUrl() {
  const baseUrl = useApiBaseUrl(getApiScope(usePathname())) || defaultBaseUrl;
  const { server, setServerVariables } = useServer();
  useEffect(() => {
    if (server && server.variables.baseUrl !== baseUrl) setServerVariables({ baseUrl });
  }, [baseUrl, server, setServerVariables]);
  return null;
}
codeUsages.add('curl', curl);
codeUsages.add('javascript', javascript);
codeUsages.add('python', python);
export const OpenAPIPage = createOpenAPIPageBase({
  highlighter: createShikiHighlighter(() => highlighter, { defaultColor: false, themes: { light: 'github-light', dark: 'github-dark' } }),
  codeUsages,
  generateCodeSamples: ({ operation }) => {
    const fields = (operation as typeof operation & { 'x-fpl-file-fields'?: string[] })['x-fpl-file-fields'];
    return Array.isArray(fields) ? multipartExamples(fields as string[]) : [];
  },
  playground: { enabled: false },
  content: {
    renderOperationLayout: (slots) => <div className="api-operation-layout">
      <SyncBaseUrl />
      <div className="api-schema-column">
        {slots.header}{slots.description}{slots.authSchemes}{slots.parameters}
        {slots.body}
        {slots.responses && <section className="api-responses">{slots.responses}</section>}
        {slots.callbacks}
      </div>
      <div className="api-example-column">{slots.apiExample}</div>
    </div>,
  },
  generateTypeScriptDefinitions: false,
  showResponseSchema: true,
});
