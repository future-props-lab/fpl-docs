import { diagrams } from '@/lib/architecture/diagrams';
import type { Diagram } from '@/lib/architecture/types';
import { DiagramViewport } from './diagram-viewport';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';

// Pure server rendering: diagrams remain available in static exports without a
// browser renderer, CDN, or access to any provider repository at build time.
function lines(text: string, maxWidth = 28) {
  const result: string[] = [];
  let line = '', width = 0;
  for (const char of text) {
    const unit = char.charCodeAt(0) > 255 ? 2 : 1;
    if (width + unit > maxWidth) { result.push(line); line = ''; width = 0; }
    line += char; width += unit;
  }
  if (line) result.push(line);
  return result;
}
function Label({ text, x, y, width = 32, className = '' }: { text: string; x: number; y: number; width?: number; className?: string }) {
  return <text x={x} y={y} textAnchor="middle" className={className}>{lines(text, width).map((line, i) => <tspan key={i} x={x} dy={i ? 19 : 0}>{line}</tspan>)}</text>;
}
export function ArchitectureDiagram({ id }: { id: keyof typeof diagrams }) {
  const diagram: Diagram = diagrams[id];
  if (!diagram) throw new Error(`Unknown architecture diagram: ${id}`);
  const width = diagram.type === 'structure' ? diagram.width : diagram.actors.length * 220;
  const height = diagram.type === 'structure' ? diagram.height : 115 + diagram.steps.length * 76;
  const sources = diagram.type === 'structure' ? diagram.nodes : diagram.actors;
  const marker = `architecture-${id}-arrow`;
  return <figure className="architecture-figure not-prose" aria-labelledby={`${id}-caption`}>
    <figcaption id={`${id}-caption`}><span>{diagram.scope}</span><strong>{diagram.title}</strong></figcaption>
    <DiagramViewport title={diagram.title} width={width} height={height}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${id}-title ${id}-description`}>
        <title id={`${id}-title`}>{diagram.title}</title><desc id={`${id}-description`}>{diagram.description}{diagram.legend}图后提供文字关系与源码链接。</desc>
        <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" className="architecture-arrow" /></marker></defs>
        {diagram.type === 'structure' ? <>
          {diagram.groups?.map(group => <g key={group.title}><rect {...{ x: group.x, y: group.y, width: group.width, height: group.height }} rx="12" className="architecture-group" /><text x={group.x + 16} y={group.y + 24} className="architecture-group-title">{group.title}</text></g>)}
          {diagram.edges.map((edge, i) => <g key={i}><polyline points={edge.points.map(p => p.join(',')).join(' ')} className="architecture-line" strokeDasharray={edge.dashed ? '6 5' : undefined} markerEnd={`url(#${marker})`} /><Label text={edge.label} x={edge.labelAt[0]} y={edge.labelAt[1]} width={24} className="architecture-edge-label" /></g>)}
          {diagram.nodes.map(node => <a key={node.id} href={node.href} target={node.href ? '_blank' : undefined} rel="noreferrer noopener" aria-label={`${node.title}${node.href ? '，查看源码' : ''}`}>
            <rect x={node.x} y={node.y} width="230" height="88" rx={node.kind === 'store' ? 3 : 9} className={`architecture-node architecture-${node.kind ?? 'component'}`} />
            <Label text={node.title} x={node.x + 115} y={node.y + (lines(node.title, 29).length > 1 ? 39 : 49)} width={29} className="architecture-node-title" />
          </a>)}
        </> : <>
          {diagram.actors.map((actor, i) => <g key={actor.title}><line x1={110 + i * 220} y1="91" x2={110 + i * 220} y2={height - 20} className="architecture-lifeline" /><a href={actor.href} target={actor.href ? '_blank' : undefined} rel="noreferrer noopener" aria-label={`${actor.title}：${actor.detail}`}><rect x={20 + i * 220} y="12" width="180" height="78" rx="8" className="architecture-node" /><Label text={actor.title} x={110 + i * 220} y={lines(actor.title, 23).length > 1 ? 46 : 56} width={23} className="architecture-node-title" /></a></g>)}
          {diagram.steps.map((step, i) => {
            const y = 144 + i * 76;
            if ('note' in step) return <g key={i}><rect x="20" y={y - 24} width={width - 40} height="56" rx="6" className="architecture-note" /><Label text={step.note} x={width / 2} y={y - 1} width={Math.floor(width / 8)} className="architecture-node-detail" /></g>;
            const start = 110 + step.from * 220, end = 110 + step.to * 220;
            const loopDirection = step.from === diagram.actors.length - 1 ? -1 : 1;
            return <g key={i}><path d={start === end ? `M ${start} ${y} h ${56 * loopDirection} v 25 h ${-56 * loopDirection}` : `M ${start} ${y} H ${end}`} className="architecture-line" strokeDasharray={step.returned ? '6 5' : undefined} markerEnd={`url(#${marker})`} /><Label text={`${i + 1}. ${step.label}`} x={start === end ? start + 100 * loopDirection : (start + end) / 2} y={y - 22} width={start === end ? 24 : Math.max(25, Math.abs(end - start) / 8)} className="architecture-edge-label" /></g>;
          })}
        </>}
      </svg>
    </DiagramViewport>
    {id === 'system-context' && <section className="architecture-modules" aria-label={`${diagram.title}模块说明`}>
      <h3>模块说明</h3>
      <dl>{sources.map((node, i) => <div key={i}>
        <dt>{node.title}{node.href && <a href={node.href} target="_blank" rel="noreferrer noopener" aria-label={`${node.title}源码`}>源码 ↗</a>}</dt>
        <dd>{node.detail}</dd>
      </div>)}</dl>
    </section>}
    <Accordions className="architecture-text" keepMounted><Accordion title="调用关系明细" id={`${id}-sources`}>
      {id !== 'system-context' && <><p>{diagram.description}</p><dl>{sources.map((node, i) => <div key={i}><dt>{node.href ? <a href={node.href} target="_blank" rel="noreferrer noopener">{node.title}</a> : node.title}</dt><dd>{node.detail}</dd></div>)}</dl></>}
      <p>{diagram.legend}</p>
      {diagram.type === 'structure' ? <ul>{diagram.edges.map((edge, i) => <li key={i}>{diagram.nodes.find(n => n.id === edge.from)?.title} → {diagram.nodes.find(n => n.id === edge.to)?.title}：{edge.label}</li>)}</ul> : <ol>{diagram.steps.map((step, i) => <li key={i}>{'note' in step ? step.note : `${diagram.actors[step.from].title} → ${diagram.actors[step.to].title}：${step.label}`}</li>)}</ol>}
    </Accordion></Accordions>
  </figure>;
}
