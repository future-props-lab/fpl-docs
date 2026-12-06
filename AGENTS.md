# fpl-docs

本仓库维护未来道具研究所官方文档，使用 Next.js + Fumadocs 静态导出。官网独立维护于 `fpl-website`。

- 文档默认中文；使用指南、开发指南、API 参考分栏，当前内容写在 `content/docs/current/`，导航在各层 `meta.json`。产品指南保留 `workshops/` 地址，通过 `lib/navigation.ts` 归入使用指南。
- 配色参考 Core 的 `web/src/shared/ui/theme.css`，在本站维护独立的 CSS 变量映射；不引入相邻仓库的运行时依赖。
- 提供方仓库是正式接口和命令的事实来源。本仓库组织读者入口，不复制完整接口契约或私有实现。
- 不将本机路径、个人数据、凭据或未发布候选包装成公开使用指南。
- 可独立安装和构建，不依赖相邻仓库；跨站地址用 `NEXT_PUBLIC_WEBSITE_URL` 配置。
- 默认在 `main` 工作，保留已有改动；提交、推送、部署按用户授权执行。
- 交付前运行 `pnpm check`、`pnpm build` 与 `pnpm check:links`；搜索须在生产构建预览中验证。
- 版本目录使用 Fumadocs `root: "version"`；仅在真实发布节点生成快照，不预造历史版本。
- Fumadocs API 以[官方文档](https://fumadocs.dev/docs/next)和已安装包类型为准。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

- 目录与开发管理材料见[目录导航](.agent-workbench/structure.md)。
