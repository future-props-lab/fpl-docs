'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function DocumentRedirect({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => { router.replace(href + window.location.search + window.location.hash); }, [href, router]);
  return <main className="p-8"><Link href={href}>打开目标文档</Link></main>;
}
