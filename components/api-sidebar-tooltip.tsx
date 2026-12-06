'use client';

import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';

// One tooltip for the native sidebar links, including the mobile drawer.
export function ApiSidebarTooltip() {
  const id = useId();
  const [tip, setTip] = useState<{ path: string; left: number; top: number }>();
  useEffect(() => {
    let anchor: HTMLAnchorElement | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clearTimer = () => clearTimeout(timer);
    const hide = () => {
      clearTimer();
      anchor?.removeAttribute('aria-describedby');
      anchor = undefined;
      setTip(undefined);
    };
    const findLink = (target: EventTarget | null) => target instanceof Element
      ? target.closest<HTMLAnchorElement>('a:has(> .api-sidebar-label)') : null;
    const show = (link: HTMLAnchorElement) => {
      const path = link.querySelector<HTMLElement>('.api-sidebar-label')?.dataset.fullPath;
      if (!path) return;
      hide();
      anchor = link;
      link.setAttribute('aria-describedby', id);
      const rect = link.getBoundingClientRect();
      const width = Math.min(420, window.innerWidth - 24);
      const beside = rect.right + width + 20 <= window.innerWidth;
      setTip({ path,
        left: beside ? rect.right + 8 : Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)),
        top: beside ? Math.max(12, Math.min(rect.top, window.innerHeight - 160))
          : rect.bottom + 160 <= window.innerHeight ? rect.bottom + 8 : Math.max(12, rect.top - 160),
      });
    };
    const enter = (event: PointerEvent | FocusEvent) => {
      if (event instanceof PointerEvent && event.pointerType === 'touch') return;
      if (event.target instanceof Element && event.target.closest('[data-api-sidebar-tooltip]')) {
        clearTimer();
        return;
      }
      const link = findLink(event.target);
      if (!link || link === anchor) return;
      clearTimer();
      if (event.type === 'focusin') {
        if (link.matches(':focus-visible')) show(link);
      }
      else timer = setTimeout(() => show(link), 250);
    };
    const leave = (event: PointerEvent | FocusEvent) => {
      if (event.relatedTarget instanceof Element &&
        (event.relatedTarget.closest('[data-api-sidebar-tooltip]') ||
          (findLink(event.target) && findLink(event.relatedTarget) === findLink(event.target)))) return;
      clearTimer();
      timer = setTimeout(hide, 120);
    };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') hide(); };
    document.addEventListener('pointerover', enter);
    document.addEventListener('pointerout', leave);
    document.addEventListener('focusin', enter);
    document.addEventListener('focusout', leave);
    document.addEventListener('keydown', escape);
    document.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      clearTimer();
      anchor?.removeAttribute('aria-describedby');
      document.removeEventListener('pointerover', enter);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('focusin', enter);
      document.removeEventListener('focusout', leave);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [id]);
  return tip && createPortal(<div id={id} role="tooltip" data-api-sidebar-tooltip
    className="api-sidebar-tooltip" style={{ left: tip.left, top: tip.top }}>
    <code>{tip.path}</code>
  </div>, document.body);
}
