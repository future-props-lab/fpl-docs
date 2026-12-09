# fpl-docs

本仓库维护未来道具研究所官方文档，使用 Next.js + Fumadocs 静态导出。官网独立维护于 `fpl-website`。

按任务读取[约束索引](.agent-workbench/rules/index.md)。

## Agent Workbench

执行任务前读取 [Agent Workbench Skill](.agent-workbench/skills/agent-workbench/SKILL.md)，按其中流程读取项目约束，并留档重要修改与实际验证结果。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
