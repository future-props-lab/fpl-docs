import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { Cards } from 'fumadocs-ui/components/card';
import { Tabs, Tab } from 'fumadocs-ui/components/tabs';
import { DocumentCard } from '@/components/document-card';
import { baseOptions } from '@/lib/layout.shared';
import Link from 'next/link';
import { ArrowRight, BookOpen, Code2, Braces, Workflow } from 'lucide-react';

const entries = [
  { title: '使用指南', description: '选择应用，完成具体任务，再组织项目流程。', href: '/docs/current/guides/', icon: BookOpen, links: [['快速开始', '/docs/current/guides/quick-start/'], ['产品指南', '/docs/current/workshops/'], ['项目工作流', '/docs/current/guides/workflows/']] },
  { title: '开发指南', description: '从源码、组件接口到运行链路，参与应用开发。', href: '/docs/current/development/course/introduction/', icon: Code2, links: [['FPL 开发教程', '/docs/current/development/course/introduction/'], ['架构地图', '/docs/current/development/architecture/'], ['工坊组件', '/docs/current/development/application-components/']] },
  { title: 'API 参考', description: '查阅请求、响应、修订规则与正式契约。', href: '/docs/current/api/core/', icon: Braces, links: [['调用约定', '/docs/current/api/conventions/'], ['工坊 API', '/docs/current/api/applications/'], ['Core API', '/docs/current/api/core/']] },
];
const products = [
  ['思绪工坊', '资料、笔记与结构化记录', 'thought-workshop', 'thought-components'],
  ['视觉创作工坊', '角色、场景、剧本与分镜', 'visual-workshop', 'application-components'],
  ['视频剪辑工坊', '时间线、预览与视频导出', 'video-editor', 'video-components'],
  ['演示工坊', '演示文稿、图表与模板', 'presentation-workshop', 'presentation-components'],
  ['Galgame 工坊', '对白、叙事分支与演出', 'galgame-workshop', 'galgame-components'],
  ['录音标注工坊', '音频切分、转录与校对', 'audio-annotation', 'annotation-components'],
];

export default function Home() {
  return <HomeLayout {...baseOptions()} links={[
    ...entries.map(({ title, href }) => ({ text: title, url: href })),
    ...baseOptions().links ?? [],
  ]}>
    <main className="docs-welcome">
      <header className="welcome-heading">
        <div className="welcome-copy">
          <p className="welcome-label"><span className="status-dot" /> 未来道具研究所 / 文档中心</p>
          <h1>从一个想法，到一整套工作流程。</h1>
          <p className="welcome-description">使用六个独立工坊，理解公共 Core，把应用、素材与项目工作连接起来。</p>
        </div>
        <div className="welcome-actions"><Link className="welcome-primary" href="/docs/current/guides/quick-start/">开始使用 <ArrowRight size={17} /></Link><Link className="welcome-secondary" href="/docs/current/development/course/introduction/">学习架构 <Code2 size={17} /></Link></div>
      </header>
      <div className="entry-grid">{entries.map(({ title, description, href, icon: Icon, links }) => <section key={href} className="entry">
        <Icon size={23} aria-hidden="true" /><h2><Link href={href}>{title}</Link></h2><p>{description}</p>
        <ul>{links.map(([label, url]) => <li key={url}><Link href={url}>{label}<ArrowRight size={13} /></Link></li>)}</ul>
      </section>)}</div>
      <section className="product-directory" aria-labelledby="products-title">
        <div className="directory-heading"><div><p className="section-eyebrow">WORKSHOPS</p><h2 id="products-title">从你的工坊进入</h2></div><Link href="/docs/current/guides/core/">公共 Core 使用说明 <ArrowRight size={14} /></Link></div>
        <Tabs items={['使用产品', '开发组件', '查阅 API']} className="product-tabs">
          {['使用产品', '开发组件', '查阅 API'].map((label, i) => <Tab key={label} value={label} keepMounted><Cards className="home-product-cards">{products.map(([name, description, slug, dev]) => <DocumentCard key={slug} title={name} description={description} href={`/docs/current/${i === 0 ? 'workshops/' + slug : i === 1 ? 'development/' + dev : 'api/' + slug}/`} />)}</Cards></Tab>)}
        </Tabs>
      </section>
      <section className="workflow-entry">
        <div><Workflow size={23} aria-hidden="true" /><h2>用一个短片，走通项目流程</h2></div>
        <p>资料与脚本 → 分镜与镜头 → 剪辑与交付。核对每一步的输入、版本和成果。</p>
        <Link href="/docs/current/guides/workflows/">阅读工作流指南 <ArrowRight size={15} /></Link>
      </section>
      <footer className="welcome-footer"><span>当前文档 · 产品版本以提供方说明为准</span><a href="https://github.com/future-props-lab">在 GitHub 参与建设 ↗</a></footer>
    </main>
  </HomeLayout>;
}
