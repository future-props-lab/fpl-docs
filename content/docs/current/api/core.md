---
title: Core API
description: 公共 HTTP、身份授权、任务与资源接口的查阅入口。
---

## 正式定义

Core 的 HTTP 接口前缀为 `/v1`。运行服务提供的 `/v1/openapi.json` 是客户端契约来源，完整调用约定见 [Core API 与运行契约](https://github.com/future-props-lab/fpl-core/blob/main/docs/api.md)。使用对应服务实例的定义核对方法、参数、响应和错误码。

## 能力索引

| 接口范围 | 用途 |
| --- | --- |
| `/v1/identity/*` | 账号会话、应用授权与身份相关操作 |
| `/v1/tasks` | 公共任务提交与查询 |
| `/v1/tasks/{id}/stream` | 按游标读取任务事件 |
| `/v1/resources` | 公共资源管理与受控读取 |
| `/v1/applications` | 已登记的应用目录 |
| `/v1/integrations/*` | 工具 API、MCP、Skill 与外部连接配置 |

此表按路径范围帮助定位；每个操作的权限与可用方法以 OpenAPI 和运行契约为准。

## 鉴权与调用

本机看板会话、独立应用授权和 DSH 配对使用不同的身份流程。看板写请求还需满足 Host、Origin 与 CSRF 检查；不要将看板会话当成通用的服务凭据。应用接入流程见[应用接入指南](../development/application.md)。

## 任务与错误处理

保存任务回执与请求标识，再通过查询或事件流取得状态。请求结果未知时先查询原请求，避免重复执行。参数、状态枚举和错误码继续以提供方定义为准。

## 相关参考

- [任务与资源协作](../development/resources-and-tasks.md)
- [Core 资源库说明](https://github.com/future-props-lab/fpl-core/blob/main/docs/resource-library.md)
- [Core 内嵌运行](https://github.com/future-props-lab/fpl-core/blob/main/docs/embedded.md)
