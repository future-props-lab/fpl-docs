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

- `content/docs/current/`：当前版本 Markdown / MDX。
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
- `development/`：开发环境、应用接入、架构、任务与资源协作、贡献。
- `api/`：Core、应用和连接器的正式接口入口与能力索引。

产品文档描述具体操作，跨应用指南描述分工与交接；不能把工作组织示例写成已经实现的自动集成。API 参数和完整 schema 由提供方维护，本站不手工复制。各产品独立版本，以运行服务及其发布说明核对兼容范围。

Core 参考来源为 `web/src/shared/ui/theme.css`：暖白、深棕文字与陶橙色，深色使用同源调色板。本站不导入相邻仓库，不依赖 Core 服务。

## 文档版本

目前只展示“当前版本”。真实发布节点使用：

```sh
pnpm docs:version 1.0.0
```

命令复制当前内容为 `content/docs/1.0.0/`，保留各层导航，禁止覆盖已有版本。Fumadocs 根据 `root: "version"` 提供版本切换，优先保留同一页面位置。生成后重新构建、检查链接并审阅；该命令不提交、推送或发布。

文档版本是站点快照，不自动表示所有工坊具有相同软件版本。归档前需记录实际适用的软件版本。参考 [Fumadocs 官方版本方案](https://fumadocs.dev/docs/next/navigation#versioning)。

## 部署

参考 `.env.example`，本地可创建 `.env.local`。部署环境设置 `NEXT_PUBLIC_DOCS_URL`、`NEXT_PUBLIC_WEBSITE_URL` 为真实公开 URL 后重新构建。将 `out/` 部署至支持目录索引和 404 页的静态服务器。

当前仅创建本地 Git 仓库，未绑定远端、提交或发布。页面内容以 FPL 工作区和各提供方公开说明为依据，初始化模板来自 [Fumadocs 官方脚手架](https://fumadocs.dev/docs/next)。
