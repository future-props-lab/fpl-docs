'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Expand, Minus, Plus, RotateCcw, Shrink } from 'lucide-react';

export function DiagramViewport({ title, children, width, height, source }: {
  title: string; children: ReactNode; width: number; height: number; source?: ReactNode;
}) {
  const tabsId = useId();
  const [showSource, setShowSource] = useState(false);
  const graphTab = useRef<HTMLButtonElement>(null);
  const sourceTab = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState<number | null>(null);
  const [fitScreen, setFitScreen] = useState(false);
  const [full, setFull] = useState(false);
  const [error, setError] = useState('');
  const fitScale = Math.min(1, (available.width || width) / width,
    fitScreen ? (available.height || height) / height : 1);
  const scale = zoom ?? fitScale;
  const minScale = Math.min(.1, fitScale);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const measure = () => {
      if (element.clientWidth > 0) setAvailable({
        width: element.clientWidth,
        height: Math.max(100, window.innerHeight - (toolbar.current?.offsetHeight ?? 44) - (full ? 32 : 120)),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, [full]);
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === container.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  function fitToScreen() {
    setFitScreen(true);
    setZoom(null);
    viewport.current?.scrollTo({ left: 0, top: 0 });
    requestAnimationFrame(() => container.current?.scrollIntoView({ block: 'center' }));
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === container.current) await document.exitFullscreen();
      else await container.current?.requestFullscreen();
      setError('');
    } catch { setError('浏览器未开启全屏，可使用缩放按钮查看。'); }
  }
  return <div ref={container} className="diagram-viewer">
    <div ref={toolbar} className="diagram-toolbar" role="group" aria-label={`${title}查看工具`}>
      {source ? <div className="diagram-tabs" role="tablist" aria-label="图形与源码" onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const nextSource = event.key === 'End' || (event.key !== 'Home' && !showSource);
        setShowSource(nextSource);
        (nextSource ? sourceTab : graphTab).current?.focus();
      }}>
        <button ref={graphTab} type="button" role="tab" id={`${tabsId}-graph-tab`} aria-controls={`${tabsId}-graph`} aria-selected={!showSource} tabIndex={showSource ? -1 : 0} onClick={() => setShowSource(false)}>图形</button>
        <button ref={sourceTab} type="button" role="tab" id={`${tabsId}-source-tab`} aria-controls={`${tabsId}-source`} aria-selected={showSource} tabIndex={showSource ? 0 : -1} onClick={() => setShowSource(true)}>UML 源码</button>
      </div> : <span className="diagram-tool-label">交互视图</span>}
      <div className="diagram-actions" hidden={showSource}>
      <button type="button" aria-label="缩小架构图" disabled={scale <= minScale} onClick={() => setZoom(Math.max(minScale, scale / 1.25))}><Minus size={15} /></button>
      <output aria-live="polite">{Math.round(scale * 100)}%</output>
      <button type="button" aria-label="放大架构图" disabled={scale >= 4} onClick={() => setZoom(Math.min(4, scale * 1.25))}><Plus size={15} /></button>
      <button type="button" aria-label="适应屏幕" title="适应屏幕" onClick={fitToScreen}><RotateCcw size={14} /><span>适应屏幕</span></button>
      <button type="button" onClick={toggleFullscreen} aria-label={full ? '退出架构图全屏' : '全屏查看架构图'}>{full ? <Shrink size={15} /> : <Expand size={15} />}<span>{full ? '退出全屏' : '全屏'}</span></button>
      </div>
    </div>
    {error && <p role="status" className="diagram-error">{error}</p>}
    <div ref={viewport} className="architecture-scroll diagram-panel" tabIndex={0} role={source ? 'tabpanel' : 'region'}
      id={`${tabsId}-graph`} hidden={showSource} aria-labelledby={source ? `${tabsId}-graph-tab` : undefined} aria-label={`${title}，可横向滚动`}>
      <div className="diagram-canvas" style={{ width: available.width ? width * scale : `min(100%, ${width}px)`, '--diagram-scale': scale } as CSSProperties}>{children}</div>
    </div>
    {source && <div className="diagram-source diagram-panel" role="tabpanel" id={`${tabsId}-source`} aria-labelledby={`${tabsId}-source-tab`} hidden={!showSource} tabIndex={0}>{source}</div>}
  </div>;
}
