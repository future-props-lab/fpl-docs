'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { getApiScope } from '@/lib/navigation';

const changed = 'fpl-api-base-url-change';
export const defaultBaseUrl = 'https://api.example.invalid';
const storageKey = (owner: string) => `fpl-docs:base-url:${owner}`;

export function normalizeBaseUrl(value: string): string | null {
  if (!value.trim()) return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    return url.href.replace(/\/+$/, '');
  } catch { return null; }
}

function subscribe(listener: () => void) {
  window.addEventListener(changed, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener('storage', listener);
  };
}
export function useApiBaseUrl(owner: string) {
  return useSyncExternalStore(subscribe, () => {
    try { return normalizeBaseUrl(localStorage.getItem(storageKey(owner)) ?? '') || ''; }
    catch { return ''; }
  }, () => '');
}

function BaseUrlInput({ owner }: { owner: string }) {
  const saved = useApiBaseUrl(owner);
  const [draft, setDraft] = useState<string | null>(null);
  const id = useId();
  const value = draft ?? saved;
  const invalid = normalizeBaseUrl(value) === null;
  function save() {
    const normalized = normalizeBaseUrl(value);
    if (normalized === null) return;
    try {
      if (normalized) localStorage.setItem(storageKey(owner), normalized);
      else localStorage.removeItem(storageKey(owner));
      window.dispatchEvent(new Event(changed));
      setDraft(null);
    } catch { /* Keep the entered value if browser storage is unavailable. */ }
  }
  return <div className="api-base-url">
    <label htmlFor={id}>Base URL</label>
    <input id={id} type="url" value={value} placeholder={defaultBaseUrl}
      spellCheck={false} autoComplete="off" aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      title="当前提供方的服务地址；按 Enter 或离开输入框保存"
      onChange={event => setDraft(event.target.value)} onBlur={save}
      onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); save(); } }} />
    {invalid && <span id={`${id}-error`} role="status">请输入 HTTP(S) 地址，不含凭据、查询参数或锚点。</span>}
  </div>;
}

export function ApiBaseUrlInput() {
  const pathname = usePathname();
  if (!pathname.includes('/api/')) return null;
  const owner = getApiScope(pathname);
  return <BaseUrlInput key={owner} owner={owner} />;
}
