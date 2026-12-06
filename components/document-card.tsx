import { Card, type CardProps } from 'fumadocs-ui/components/card';
import { ArrowUpRight, BookOpen, Boxes, Braces, Clapperboard, Code2, FileText, Gamepad2, Layers, Mic2, Network, Presentation, Workflow } from 'lucide-react';

export function DocumentCard(props: CardProps) {
  const title = typeof props.title === 'string' ? props.title : '';
  const Icon = /思绪/.test(title) ? FileText : /视觉/.test(title) ? Layers : /视频/.test(title) ? Clapperboard : /演示/.test(title) ? Presentation : /Galgame/.test(title) ? Gamepad2 : /录音/.test(title) ? Mic2 : /API|接口/.test(title) ? Braces : /架构|模型/.test(title) ? Network : /协作|流程|任务/.test(title) ? Workflow : /组件|Core/.test(title) ? Boxes : /开发/.test(title) ? Code2 : BookOpen;
  return <Card {...props} className={`document-card ${props.className ?? ''}`} icon={props.icon ?? <Icon aria-hidden="true" />}>
    {props.children}
    {props.href && <ArrowUpRight className="card-arrow" size={17} aria-hidden="true" />}
  </Card>;
}
