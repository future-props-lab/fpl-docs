---
title: 快速开始
description: 选择一个工坊，完成第一次源码安装与运行。
---

## 选择工坊

你不需要一次安装全部工具。从[六个工坊](../workshops/index.md)里选择一个与你当前创作目标有关的项目。

下面以视觉创作工坊为例。各平台的支持范围、依赖和当前交付状态，请先核对[视觉工坊桌面文档](https://github.com/future-props-lab/visual-workshop/blob/main/docs/desktop.md)。

## 准备环境

按照当前工作区公开说明，源码运行需要 Git、Python 3.11+、Node.js 22.12+、pnpm、uv，以及 FFmpeg/ffprobe。不同工坊的具体依赖以对应仓库为准。

这些是运行工坊的要求；仅编辑本官方文档站所需的环境见文档仓库 README。

## 获取并启动

```sh
git clone https://github.com/future-props-lab/visual-workshop.git
cd visual-workshop
pnpm run setup --desktop
pnpm --dir desktop start
```

安装脚本按仓库的 Core 锁定文件准备依赖，无需手动克隆 Core。保留安装日志，遇到失败时先核对失败步骤和提供方文档。

## 开始创作

进入工坊后，按该工坊的创作流程建立项目。如果需要模型生成或写作助手，再配置相应的模型供应商与账号，先验证连接，再使用具体功能。

- [视觉创作工坊](../workshops/visual-workshop.md)：剧情、资产、分镜和视频生成。
- [公共 Core](./core.md)：公共模型、智能体和任务能力。
- [使用与维护](https://github.com/future-props-lab/visual-workshop/blob/main/docs/usage-and-maintenance.md)：存储、运行和恢复。

## 如果你是开发者

准备修改多个工坊或公共 Core 时，请进入[联合开发指南](../development/workspace.md)。工作区固定一套组合版本，单独安装与联合开发采用不同的操作入口。
