---
title: 架构与仓库职责
description: 公共能力、工坊业务和工作流组合的边界。
---

## 三层分工

| 层次 | 职责 |
| --- | --- |
| 公共 Core | 模型、智能体、任务、资源与公共运行能力 |
| 独立工坊 | 具体创作流程、项目、业务数据与公开业务接口 |
| 联合工作区 | 固定版本组合、跨工坊流程与联动验收 |

依赖从公共能力流向工坊应用，再由组合方组织工作流。Core 不反向依赖某个具体工坊，调用方不读取另一个工坊的私有数据库。

## 官网与文档

`fpl-website` 维护品牌介绍、工坊展示与文档入口。`fpl-docs` 维护本官方文档站。两者独立安装、构建和部署，通过公开 URL 互相连接。

网站不承担工坊业务后端，也不依赖本地 Core 服务。正式接口定义继续归提供方仓库维护。

## 继续阅读

- [完整架构与契约](https://github.com/future-props-lab/fpl-workspace/blob/main/docs/architecture.md)
- [新工坊接入](https://github.com/future-props-lab/fpl-workspace/blob/main/docs/adding-plugins.md)
- [Core API](https://github.com/future-props-lab/fpl-core/blob/main/docs/api.md)
