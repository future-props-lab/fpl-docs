import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import Link from 'next/link';
import { BookOpen, Code2, Braces, Workflow } from 'lucide-react';

const entries = [
  { title: '使用指南', description: '选择应用，完成具体任务，再把应用连接成项目流程。', href: '/docs/current/guides/', icon: BookOpen, links: [['快速开始', '/docs/current/guides/quick-start/'], ['产品指南', '/docs/current/workshops/'], ['项目工作流', '/docs/current/guides/workflows/']] },
  { title: '开发指南', description: '构建独立应用，接入 Core，理解任务与资源的协作方式。', href: '/docs/current/development/', icon: Code2, links: [['准备开发环境', '/docs/current/development/workspace/'], ['接入一个应用', '/docs/current/development/application/'], ['架构与职责', '/docs/current/development/architecture/']] },
  { title: 'API 参考', description: '查找 Core、应用与连接器的接口定义和调用约定。', href: '/docs/current/api/', icon: Braces, links: [['Core API', '/docs/current/api/core/'], ['应用接口', '/docs/current/api/applications/'], ['连接器与集成', '/docs/current/api/connectors/']] },
];
const products = [
  ['思绪工坊', '资料、笔记与结构化记录', 'thought-workshop'],
  ['视觉创作工坊', '角色、场景、剧本与分镜', 'visual-workshop'],
  ['视频剪辑工坊', '时间线、预览与视频导出', 'video-editor'],
  ['演示工坊', '演示文稿与信息表达', 'presentation-workshop'],
  ['Galgame 工坊', '对白、叙事分支与演出', 'galgame-workshop'],
  ['录音标注工坊', '音频切分、转录与校对', 'audio-annotation'],
];

export default function Home() {
  return <HomeLayout {...baseOptions()} links={[
    ...entries.map(({ title, href }) => ({ text: title, url: href })),
    ...baseOptions().links ?? [],
  ]}>
    <main className="docs-welcome">
      <header className="welcome-heading">
        <p className="welcome-label">未来道具研究所 / 文档中心</p>
        <h1>使用应用，构建应用，<br />连接项目工作流。</h1>
        <p className="welcome-description">从第一次使用到开发接入，找到你需要的操作指南和接口参考。</p>
      </header>
      <div className="entry-grid">{entries.map(({ title, description, href, icon: Icon, links }) => <section key={href} className="entry">
        <Icon size={23} aria-hidden="true" /><h2><Link href={href}>{title}</Link></h2><p>{description}</p>
        <ul>{links.map(([label, url]) => <li key={url}><Link href={url}>{label}</Link></li>)}</ul>
      </section>)}</div>
      <section className="workflow-entry">
        <div><Workflow size={21} aria-hidden="true" /><h2>从一个完整项目开始</h2></div>
        <p>以短片为例，明确资料、脚本、分镜与剪辑的分工，检查每一步的交付内容。</p>
        <Link href="/docs/current/guides/workflows/">阅读项目工作流指南</Link>
      </section>
      <section className="product-directory" aria-labelledby="products-title">
        <div className="directory-heading"><h2 id="products-title">按产品查找</h2><Link href="/docs/current/guides/core/">公共 Core 使用说明</Link></div>
        <div className="product-links">{products.map(([name, description, slug]) => <Link key={slug} href={`/docs/current/workshops/${slug}/`}><strong>{name}</strong><span>{description}</span></Link>)}</div>
      </section>
      <footer className="welcome-footer"><span>当前文档 · 产品版本以各提供方说明为准</span><a href="https://github.com/future-props-lab">在 GitHub 参与建设</a></footer>
    </main>
  </HomeLayout>;
}
