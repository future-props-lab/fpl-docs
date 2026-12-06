import type { StructuredData } from 'fumadocs-core/mdx-plugins/remark-structure';

// Give interactive content meaningful excerpts and deep links. The source
// remains MDX; the search index never exposes component props as user text.
export function readableSearchData(data: StructuredData, raw: string): StructuredData {
  const endpoints = new Map<string, string>();
  for (const match of raw.matchAll(/<ApiEndpoint method="([A-Z]+)" path=\{"([^"]+)"\} id="([^"]+)"/g)) {
    endpoints.set(`${match[1]} ${match[2]}`, match[3]);
  }
  const headings = [...data.headings];
  for (const [content, id] of endpoints) headings.push({ id, content });
  for (const match of raw.matchAll(/<Accordion title="([^"]+)" id="([^"]+)"/g)) {
    if (!headings.some(h => h.id === match[2])) headings.push({ id: match[2], content: match[1] });
  }
  let endpoint: string | undefined;
  let section: string | undefined;
  return {
    headings,
    contents: data.contents.map(item => {
      if (section !== item.heading) { endpoint = undefined; section = item.heading; }
      const signature = item.content.replace(/^`|`$/g, '').trim();
      if (endpoints.has(signature)) endpoint = endpoints.get(signature);
      const content = item.content.replace(/<Card\s+([^>]+)\/>/g, (_, attributes: string) => {
        const values: Record<string, string> = {};
        for (const attr of attributes.matchAll(/(title|description)=("(?:\\.|[^"\\])*")/g)) values[attr[1]] = JSON.parse(attr[2]);
        return [values.title, values.description].filter(Boolean).join('：');
      });
      return { ...item, content, heading: endpoint ?? item.heading };
    }),
  };
}
