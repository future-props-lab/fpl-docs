---
title: 参与建设
description: 报告问题、改进文档，或参与工坊开发。
---

## 报告问题

在对应工坊的 GitHub 仓库提交问题，附上系统、版本、复现步骤、预期行为和实际结果。分享日志或截图前移除令牌、账号及个人项目内容。

通过[GitHub 组织](https://github.com/future-props-lab)找到对应仓库。

## 改进文档

本网站的文档使用 Markdown / MDX 编写。优先改进清楚、可复现的操作步骤；涉及命令和接口时，核对提供方仓库的当前说明，并保留来源链接。

在文档仓库中执行：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

交付前运行 `pnpm check`、`pnpm build` 和 `pnpm check:links`。生产搜索索引在构建时生成，使用 `pnpm preview` 验证搜索。

## 参与代码开发

先阅读[联合开发指南](./workspace.md)与目标仓库开发规则。修改公共接口时，明确兼容范围，并核对调用方与组合流程。

正式发布之前，区分当前源码能力、候选功能与已验证的发布版本。
