import { apiSearchContent } from '@/lib/api/reference';
import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';
import { readableSearchData } from '@/lib/search-index';
export const revalidate = false;
export const { staticGET: GET } = createFromSource(source, {
  buildIndex: async page => {
    const raw = await page.data.getText('raw');
    const structuredData = readableSearchData(page.data.structuredData, raw);
    structuredData.contents = structuredData.contents.filter(item => !/OpenApiOperation/i.test(item.content));
    structuredData.contents.push(...apiSearchContent(raw).map(content => ({ content, heading: undefined })));
    return { id: page.url, url: page.url, title: page.data.title, description: page.data.description, structuredData };
  },
});
