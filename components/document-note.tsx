import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

/** Secondary reading conventions stay available without preceding every table. */
export function DocumentNote({ title, children }: { title: string; children: ReactNode }) {
  return <details className="document-note">
    <summary><ChevronRight size={14} aria-hidden="true" />{title}</summary>
    <div>{children}</div>
  </details>;
}
