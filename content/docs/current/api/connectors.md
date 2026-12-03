---
title: 连接器与集成
description: DSH 公共调用接口和 Core 集成能力的参考入口。
---

## DSH 公共调用接口

DSH 连接层通过 `ctx.dshCore` 提供应用登记、任务和资源能力。它管理宿主集成与连接，不拥有 Core 的业务数据库。

| 接口 | 用途 |
| --- | --- |
| `registerApplication` | 登记应用、工具与可选看板入口 |
| `submit` | 提交公共能力任务并取得回执 |
| `task` / `events` / `cancel` | 查询任务、读取事件与显式取消 |
| `putResource` / `importResource` | 提交或导入资源 |
| `resource` / `resourceChunk` | 读取资源信息与内容分块 |

签名、请求字段和权限范围见 [Core API 与运行契约](https://github.com/future-props-lab/fpl-core/blob/main/docs/api.md)。可运行的登记示例见 [dashboard-app](https://github.com/future-props-lab/fpl-core/tree/main/examples/dashboard-app)。

## 工具 API、MCP、Skill 与外部连接

Core 集成中心提供这些配置的公共管理入口。应用拥有的集成适配器通过公开接口登记。配置导入、启用与实际执行是不同的步骤，调用方应保留执行回执。

完整类型、HTTP 定义来源以及导入和恢复约定见 [Core 集成中心](https://github.com/future-props-lab/fpl-core/blob/main/docs/integrations.md)。

## 应用连接器

各应用自己的 DSH 工具和操作范围由应用维护，从[应用接口索引](./applications.md)进入对应接入说明。
