'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { contextualDocumentationHref } from '@/lib/navigation';

export default function DefaultSearchDialog(props: SharedProps) {
  const pathname = usePathname();
  const { locale } = useI18n(); // (optional) for i18n
  const search = useStaticSearch({
    locale,
  });
  const data = useMemo(() => search.data && ({
    ...search.data,
    items: search.data.items.map(item => item.type === 'table' ? {
      ...item, rows: item.rows.map(row => ({ ...row, url: contextualDocumentationHref(row.url, pathname) })),
    } : { ...item, url: contextualDocumentationHref(item.url, pathname) }),
  }), [search.data, pathname]);

  return (
    <SearchDialog {...search} {...props} data={data}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
