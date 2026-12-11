import { OpenAPIPage } from './openapi-page';
import { getOperation } from '@/lib/api/reference';
import type { OpenAPIPageProps } from 'fumadocs-openapi/ui';
export function OpenApiOperation({ owner, id, version = 'current' }: { owner: string; id: string; version?: string }) {
  const { entry, bundled } = getOperation(owner, id, version);
  const operations = [{ path: entry.publicPath ?? entry.path, method: entry.method }] as OpenAPIPageProps['operations'];
  return <div className="openapi-reference not-prose">
    <OpenAPIPage document={owner} payload={{ bundled }} operations={operations} showTitle={false} showDescription={false} />
  </div>;
}
