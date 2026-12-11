import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { OpenAPIPageProps } from 'fumadocs-openapi/ui';

type Document = NonNullable<Extract<OpenAPIPageProps, { payload: unknown }>['payload']['bundled']>;
export type ReferenceEntry = { id: string; method: string; path: string; group: string; source: string; publicPath?: string; sourcePath?: string };
export type Reference = { owner: string; title: string; revision: string; source: string; entries: ReferenceEntry[]; document: Document };
const owners = ['core', 'thought-workshop', 'visual-workshop', 'video-editor', 'presentation-workshop', 'galgame-workshop', 'audio-annotation'];
const cache = new Map<string, Reference>();
export function getReference(owner: string, version = 'current'): Reference {
  if (!owners.includes(owner)) throw new Error(`Unknown API owner: ${owner}`);
  if (!/^(current|\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?)$/.test(version)) throw new Error('Unknown API version');
  const key = `${version}/${owner}`;
  let reference = cache.get(key);
  if (!reference) {
    reference = JSON.parse(readFileSync(join(process.cwd(), version === 'current' ? 'lib/api/reference' : `lib/api/versions/${version}`, `${owner}.json`), 'utf8')) as Reference;
    cache.set(key, reference);
  }
  return reference;
}

// Ship only the selected operation and its reachable schemas to the browser.
export function getOperation(owner: string, id: string, version = 'current') {
  const reference = getReference(owner, version);
  const entry = reference.entries.find(entry => entry.id === id);
  if (!entry) throw new Error(`Unknown API operation: ${owner}/${id}`);
  const document = reference.document;
  const original = document.paths![entry.path]!;
  const item = Object.fromEntries(Object.entries(original).filter(([key]) =>
    !['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'].includes(key) || key === entry.method));
  const components: Record<string, Record<string, unknown>> = {};
  const seen = new Set<string>();
  function visit(value: unknown) {
    if (!value || typeof value !== 'object') return;
    const object = value as Record<string, unknown>;
    if (typeof object.$ref === 'string' && !seen.has(object.$ref)) {
      seen.add(object.$ref);
      const parts = object.$ref.slice(2).split('/').map(part => part.replaceAll('~1', '/').replaceAll('~0', '~'));
      if (parts[0] !== 'components' || parts.length !== 3) throw new Error(`Unsupported ref: ${object.$ref}`);
      const [, kind, name] = parts;
      const resolved = (document.components as Record<string, Record<string, unknown>>)[kind]?.[name];
      if (!resolved) throw new Error(`Unresolved ref: ${object.$ref}`);
      (components[kind] ??= {})[name] = resolved;
      visit(resolved);
    }
    Object.values(object).forEach(visit);
  }
  visit(item);
  if (document.components?.securitySchemes) components.securitySchemes = document.components.securitySchemes;
  const bundled = structuredClone({ ...document, paths: { [entry.publicPath ?? entry.path]: item }, components }) as Document;
  // Pydantic generates display titles such as "Asset Id" for primitive fields.
  // Keep model names, but show the actual primitive type in the schema UI.
  function displayTypes(value: unknown) {
    if (!value || typeof value !== 'object') return;
    const object = value as Record<string, unknown>;
    // OpenAPI 3.1 uses contentMediaType for uploaded bytes; the UI's file
    // renderer and example generators also need the equivalent binary format.
    if (object.type === 'string' && object.contentMediaType === 'application/octet-stream') object.format ??= 'binary';
    if (object.title && object.type !== 'object' && (object.type || object.anyOf || object.oneOf)) delete object.title;
    Object.values(object).forEach(displayTypes);
  }
  displayTypes(bundled);
  function resolve(value: unknown): Record<string, unknown> | undefined {
    if (!value || typeof value !== 'object') return;
    const object = value as Record<string, unknown>;
    if (typeof object.$ref !== 'string') return object;
    let target: unknown = bundled;
    for (const part of object.$ref.slice(2).split('/')) target = (target as Record<string, unknown>)[part.replaceAll('~1', '/').replaceAll('~0', '~')];
    return target as Record<string, unknown>;
  }
  const operation = bundled.paths![entry.publicPath ?? entry.path]![entry.method as keyof typeof original] as Record<string, unknown>;
  // A documentation-only server variable drives every native code generator.
  bundled.servers = [{ url: '{baseUrl}', variables: { baseUrl: { default: 'https://api.example.invalid' } } }];
  delete bundled.paths![entry.publicPath ?? entry.path]!.servers;
  delete operation.servers;
  // Localize framework-generated labels only; provider-authored descriptions stay intact.
  for (const raw of Object.values(operation.responses ?? {})) {
    const response = resolve(raw);
    if (!response) continue;
    if (response.description === 'Successful Response') response.description = '请求成功';
    if (response.description === 'Validation Error') response.description = '请求校验失败';
    for (const rawMedia of Object.values(response.content ?? {})) {
      const schema = resolve(resolve(rawMedia)?.schema);
      if (schema && Object.keys(schema).length === 0) {
        schema.description = '接口定义未声明响应结构；实际返回内容以服务端为准。';
      }
    }
  }
  const requestBody = resolve(operation.requestBody);
  const media = (requestBody?.content as Record<string, { schema?: unknown }> | undefined)?.['multipart/form-data'];
  const schema = resolve(media?.schema);
  const files = Object.entries(schema?.properties ?? {}).filter(([, raw]) => {
    const field = resolve(raw);
    const item = field?.type === 'array' ? resolve(field.items) : field;
    return item?.format === 'binary';
  }).map(([name]) => name);
  if (files.length) operation['x-fpl-file-fields'] = files;
  return { reference, entry, bundled };
}

export function apiMarkdown(raw: string): string {
  return raw.replace(/<OpenApiOperation owner="([^"]+)" id="([^"]+)"(?: version="([^"]+)")?\s*\/>/g, (_, owner: string, id: string, version = 'current') => {
    const { reference, entry, bundled } = getOperation(owner, id, version);
    return `${entry.source ? `[查看源码 ${reference.revision.slice(0, 12)}](${entry.source}) · ` : ''} [调用约定](/docs/${version}/api/${owner === 'core' ? '' : `${owner}/`}conventions/)\n\n## ${entry.method.toUpperCase()} ${entry.publicPath ?? entry.path}\n\n接口与字段定义：\n\n\`\`\`json\n${JSON.stringify({ paths: bundled.paths, components: bundled.components }, null, 2)}\n\`\`\``;
  });
}

export function apiSearchContent(raw: string): string[] {
  return [...raw.matchAll(/<OpenApiOperation owner="([^"]+)" id="([^"]+)"(?: version="([^"]+)")?\s*\/>/g)].flatMap(([, owner, id, version = 'current']) => {
    const { bundled } = getOperation(owner, id, version);
    const fields = new Set<string>();
    function collect(value: unknown) {
      if (!value || typeof value !== 'object') return;
      const object = value as Record<string, unknown>;
      if (object.properties && typeof object.properties === 'object') Object.keys(object.properties).forEach(key => fields.add(key));
      if (typeof object.name === 'string') fields.add(object.name);
      Object.values(object).forEach(collect);
    }
    collect(bundled);
    const names = [...fields];
    return Array.from({ length: Math.ceil(names.length / 12) }, (_, index) =>
      `字段：${names.slice(index * 12, index * 12 + 12).join('、')}`);
  });
}
