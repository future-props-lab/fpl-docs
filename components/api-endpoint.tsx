import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import type { ReactNode } from 'react';

export function ApiEndpoint({ method, path, id, children }: {
  method: string; path: string; id: string; children: ReactNode;
}) {
  return <Accordions className="api-endpoint" keepMounted>
    <Accordion id={id} value={id} title={<span className="api-endpoint-label">
      <span className="http-method" data-method={method}>{method}</span>
      <code>{path}</code>
    </span>}>
      {children}
    </Accordion>
  </Accordions>;
}
