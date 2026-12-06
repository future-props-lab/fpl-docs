# 未来道具研究所 · 官方文档

基于 Next.js + Fumadocs 的独立文档站。官网另由 `fpl-website` 维护；本仓库可独立安装、构建与部署。

## 本地运行

需要 Node.js 22+、pnpm 12.15.0。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

文档地址为 http://localhost:4322；官网链接默认指向 http://localhost:4321。生产预览：

```sh
pnpm check
pnpm build
pnpm check:links
pnpm preview
```

静态产物在 `out/`。搜索采用 Fumadocs 内置静态索引，无需外部搜索账号；应在生产预览中验证中文查询。

## 编写内容

- `content/docs/current/`：当前版本 MDX。页面路由保持不变，使用 Fumadocs 内容组件组织阅读。
- 每层 `meta.json`：分组、顺序与版本类型。
- `app/docs/[[...slug]]/page.tsx`：文章布局、目录及元数据。
- `app/global.css`：Core 浅色／深色配色的独立变量映射与文档阅读样式。
- `lib/navigation.ts`：将产品指南归入使用指南，保留已有 `/workshops/` 链接。
- `components/search.tsx`：静态搜索客户端。
- `/llms.txt`、`/llms-full.txt`：由文档生成的机器可读入口。

站内文档优先使用相对文件链接，由 Fumadocs 转换为路由；归档后链接保持在同一版本。正式 API 与安装细节直接引用提供方仓库，避免维护多份合同。

## 内容结构

顶部为使用指南、开发指南、API 参考三个入口，侧栏仅展示当前分类。

- `guides/`：快速开始、公共 Core、常见问题与项目工作流。
- `workshops/`：产品操作指南；导航归入使用指南，已有 URL 保留。
- `development/`：开发环境、应用接入、代码地图、Core 组件、模型执行链、前端嵌入接口、六个工坊的组件与调用链、任务恢复与组件协作。
- `development/course/`：以录音标注贯穿的 12 章开发教程，覆盖架构、接口、字段、编辑与任务。数据存储拆为短小节，字段字典单独查阅；UML 与 ER 图对应实际实现。`source-baseline.mdx` 和 `public/course/source-baseline.json` 记录 Go 开发快照依据。
- `api/`：六个工坊的 299 项业务接口摘要、公共调用约定、Core 任务与资源、连接器方法和正式定义入口。

产品文档描述具体操作，跨应用指南描述分工与交接；不能把工作组织示例写成已经实现的自动集成。完整 schema 由提供方维护；本站按固定源码基线整理参数与响应的字段摘要，嵌套类型和自定义校验链接至提供方，不保存另一份完整 OpenAPI。各产品独立版本，以运行服务及其发布说明核对兼容范围。

开发架构页按组件说明源码入口、输入输出、状态归属、调用链和验证入口。源码链接固定到 `development/architecture.mdx` 中登记的提交；更新描述时同时核对符号和行号。内部实现路径供对应仓库维护者定位，不作为消费者可直接导入的 SDK。正式契约仍由提供方维护，本站只摘录必要的接口片段。

Core 参考来源为 `web/src/shared/ui/theme.css`：暖白、深棕文字与陶橙色，深色使用同源调色板。本站不导入相邻仓库，不依赖 Core 服务。

## 内容组件与交互

- 首页与分类入口使用 Fumadocs `Cards / Card`，`DocumentCard` 统一产品图标、悬停反馈和 Core 配色。文档卡片使用相对 `.mdx` 链接，由页面的 `source.resolveHref` 保持版本内导航。
- 产品、组件和接口用 `Tabs / Tab` 切换。内容面板使用 `keepMounted`，重要面板有稳定 `id`；保留原章节标题，确保目录、搜索和旧锚点可打开对应面板。
- 安装、接入和项目流程用 `Steps / Step`；FAQ 和接口用 `Accordions / Accordion`。`ApiEndpoint` 保留固定方法、路径和可复制锚点，不发起业务请求。
- `Files / Folder / File` 展示源码目录；请求字段可用 `TypeTable` 展开约束，旁边保留完整字段表及源码类型链接。
- 搜索索引整理卡片摘要，为接口和 FAQ 增加精确落点；修改组件组织后，应在生产预览核对搜索展开行为。
- 动效集中在卡片悬停、标签切换和面板展开，遵循系统的减少动态效果设置。长表和长图只在各自容器中滚动。

新增交互时检查键盘操作、深色主题、390px 窄屏、页面级横向溢出和静态 HTML 内容完整性。组件演示不应替代实际产品契约或伪造接口样例。

## 架构图维护

`lib/architecture/diagrams.ts` 保存分层关系图和场景时序的数据，`components/architecture-diagram.tsx` 在服务端输出 SVG，`components/diagram-viewport.tsx` 提供缩放、重置和浏览器全屏。MDX 使用 `<ArchitectureDiagram id="图标识" />` 引用；无需浏览器图形库或外部服务。图内仅保留模块名称和必要的关系标签。系统总览在图下按模块解释职责，其余页面复用已有组件表；图例与文字关系收在“调用关系明细”中。避免在图、表和正文重复解释同一职责。

架构页区分逻辑职责和运行进程，工坊页展开组件及关键场景。不要把仓库、进程、类画成同一层。新增节点时同时更新对应组件表与接口链接；归档文档版本时也需冻结所引用的图数据，避免旧版页面跟随当前实现变化。

## UML 图维护

在 MDX 中使用标准的 `mermaid` 围栏代码块。`source.config.ts` 注册 Fumadocs 自带的 `remarkMdxMermaid`；`components/mermaid.tsx` 按需加载 Mermaid，在浏览器渲染类图、时序图等，并复用本站缩放／全屏组件。它与上方服务端关系图是两个渲染入口。

每张图写 `accTitle:` 和 `accDescr:`，提供可访问的名称与关系说明。图形与可复制源码通过 Tabs 切换；主题沿用 Core 色板，渲染失败保留源码入口。渲染使用 `securityLevel: 'strict'`，源码引用放在图下的普通链接里。无需远端图形服务，图文本随 MDX 版本一起归档。实际示例见 `content/docs/current/development/uml.mdx`。

## 文档版本

目前只展示“当前版本”。真实发布节点使用：

```sh
pnpm docs:version 1.0.0
```

命令复制当前内容为 `content/docs/1.0.0/`，保留各层导航，禁止覆盖已有版本。Fumadocs 根据 `root: "version"` 提供版本切换，优先保留同一页面位置。生成后重新构建、检查链接并审阅；该命令不提交、推送或发布。

文档版本是站点快照，不自动表示所有工坊具有相同软件版本。归档前需记录实际适用的软件版本。参考 [Fumadocs 官方版本方案](https://fumadocs.dev/docs/next/navigation#versioning)。

## 部署

参考 `.env.example`，本地可创建 `.env.local`。部署环境设置 `NEXT_PUBLIC_DOCS_URL`、`NEXT_PUBLIC_WEBSITE_URL` 为真实公开 URL 后重新构建。将 `out/` 部署至支持目录索引和 404 页的静态服务器。

源码维护于公开仓库 [future-props-lab/fpl-docs](https://github.com/future-props-lab/fpl-docs)，静态网站尚未部署。页面内容以 FPL 工作区和各提供方公开说明为依据，初始化模板来自 [Fumadocs 官方脚手架](https://fumadocs.dev/docs/next)。


目录与文件归档说明见[目录导航](.agent-workbench/structure.md)。
