'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { DiagramViewport } from './diagram-viewport';

// Mermaid keeps global configuration. Serialize configuration + rendering so
// multiple diagrams and rapid theme switches cannot change each other's theme.
let renderQueue: Promise<void> = Promise.resolve();

export function Mermaid({ chart }: { chart: string }) {
  const id = `uml-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState('');
  const [width, setWidth] = useState(640);
  const [height, setHeight] = useState(480);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const section = useRef<HTMLElement>(null);
  const userNavigated = useRef(false);
  const anchorSettled = useRef(false);
  useEffect(() => {
    const stop = () => { userNavigated.current = true; };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    for (const event of events) window.addEventListener(event, stop, { capture: true, passive: true });
    return () => { for (const event of events) window.removeEventListener(event, stop, true); };
  }, []);
  // Mermaid replaces its provisional height after navigation. Correct that one
  // initial layout shift only; later theme changes and user scrolling own the view.
  useLayoutEffect(() => {
    if (!svg || anchorSettled.current) return;
    anchorSettled.current = true;
    if (userNavigated.current || !location.hash) return;
    let id: string;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (target && section.current &&
        (section.current.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [svg]);
  const title = chart.match(/^\s*accTitle:\s*(.+)$/m)?.[1] ?? 'UML 图';

  useEffect(() => {
    let cancelled = false;
    setError(false);
    renderQueue = renderQueue.catch(() => {}).then(async () => {
      if (cancelled) return;
      try {
        const { default: mermaid } = await import('mermaid');
        if (cancelled) return;
        const style = getComputedStyle(document.documentElement);
        const color = (name: string) => style.getPropertyValue(`--core-${name}`).trim();
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          theme: 'base',
          fontFamily: 'Inter, PingFang SC, Microsoft YaHei, system-ui, sans-serif',
          themeVariables: {
            darkMode: resolvedTheme === 'dark',
            background: color('surface'),
            primaryColor: color('surface-soft'),
            primaryTextColor: color('text'),
            primaryBorderColor: color('accent'),
            secondaryColor: color('bg'),
            tertiaryColor: color('accent-soft'),
            lineColor: color('muted'),
            textColor: color('text'),
            mainBkg: color('surface-soft'),
            nodeBorder: color('accent'),
            actorBkg: color('surface-soft'),
            actorBorder: color('accent'),
            actorTextColor: color('text'),
            actorLineColor: color('muted'),
            signalColor: color('text'),
            signalTextColor: color('text'),
            labelBoxBkgColor: color('accent-soft'),
            labelBoxBorderColor: color('accent'),
            labelTextColor: color('text'),
            loopTextColor: color('text'),
            noteBkgColor: color('accent-soft'),
            noteBorderColor: color('accent'),
            noteTextColor: color('text'),
          },
          flowchart: { htmlLabels: false },
        });
        const result = await mermaid.render(id, chart);
        if (!cancelled) {
          const document = new DOMParser().parseFromString(result.svg, 'image/svg+xml');
          const viewBox = document.documentElement.getAttribute('viewBox')?.split(/\s+/);
          const naturalWidth = Number(viewBox?.[2]);
          const naturalHeight = Number(viewBox?.[3]);
          setWidth(Number.isFinite(naturalWidth) && naturalWidth > 0 ? Math.ceil(naturalWidth) + 32 : 640);
          setHeight(Number.isFinite(naturalHeight) && naturalHeight > 0 ? Math.ceil(naturalHeight) + 48 : 480);
          setSvg(result.svg);
        }
      } catch {
        if (!cancelled) { setSvg(''); setError(true); }
      }
    });
    return () => { cancelled = true; };
  }, [chart, id, resolvedTheme, attempt]);

  return <section ref={section} className="uml-diagram not-prose" aria-label={title}>
    <DiagramViewport title={title} width={width} height={height}
      source={<CodeBlock><Pre><code>{chart}</code></Pre></CodeBlock>}>
      {svg ? <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="mermaid-placeholder" role="status">
        {error ? <><p>图形暂时无法渲染，可以切换到「UML 源码」查看。</p><button type="button" onClick={() => setAttempt(n => n + 1)}>重新渲染</button></> : '正在绘制 UML 图…'}
      </div>}
    </DiagramViewport>
    <noscript><pre>{chart}</pre></noscript>
  </section>;
}
