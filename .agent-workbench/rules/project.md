# 项目约定

- 文档默认中文；使用指南、系统设计、API 参考分栏，当前内容写在 `content/docs/current/`，导航在各层 `meta.json`。产品指南保留 `workshops/` 地址，通过 `lib/navigation.ts` 归入使用指南。
- 系统设计按应用组织，每项功能单独成页，附流程图和对应代码依据。仅供程序调用的功能归入「应用集成」。复用图前核对现行实现，协作和鉴权规则用存储、迁移或行为测试二次复核。
- 配色参考 Core 的 `packages/js/design/theme/tokens.css`，在本站维护独立的 CSS 变量映射；不引入相邻仓库的运行时依赖。
- 提供方仓库是正式接口和命令的事实来源。本仓库组织读者入口，不复制完整接口契约或私有实现。
- 不将本机路径、个人数据、凭据或未发布候选包装成公开使用指南。
- 可独立安装和构建，不依赖相邻仓库；跨站地址用 `NEXT_PUBLIC_WEBSITE_URL` 配置。
- 默认在 `main` 工作，保留已有改动；提交、推送、部署按用户授权执行。
- 交付前运行 `pnpm check`、`pnpm build` 与 `pnpm check:links`；搜索须在生产构建预览中验证。
- 版本目录使用 Fumadocs `root: "version"`；仅在真实发布节点生成快照，不预造历史版本。
- Fumadocs API 以[官方文档](https://fumadocs.dev/docs/next)和已安装包类型为准。

- 目录与开发管理材料见[目录导航](../structure.md)。
