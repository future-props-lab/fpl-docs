---
title: 接入一个应用
description: 从明确职责到验证公共能力调用，逐步接入 FPL。
---

## 定义应用的职责

先写清楚应用的主要任务、业务数据和对外产出。例如分镜应用拥有镜头及其编辑状态，Core 拥有公共模型调用任务和资源。不要通过读取其他应用数据库来实现接入。

## 选择接入方式

| 场景 | 从哪里开始 |
| --- | --- |
| 构建独立应用或桌面入口 | [Core 内嵌运行说明](https://github.com/future-props-lab/fpl-core/blob/main/docs/embedded.md) |
| 通过 HTTP 使用公共能力 | [Core API](../api/core.md)，核对服务的 OpenAPI 定义 |
| 为 DSH 登记应用与工具 | [连接器与集成](../api/connectors.md)，使用公开连接层 |

独立应用需按照 Core 提供方的账号与应用授权流程接入。客户端密钥由应用后端保存；前端不持有密钥，也不直接访问其他账号的公共状态。

## 完成最小调用

从一个实际需要的公共能力开始。按提供方契约准备身份、应用标识和输入，提交一次任务，保存回执并查询结果。任务的模型选项与参数来自 Core 公开目录，避免在应用中维护一套不同的模型配置。

具体字段、调用方式和鉴权条件见 [Core API 契约](https://github.com/future-props-lab/fpl-core/blob/main/docs/api.md)。

## 验证可恢复性

检查刷新页面后能否找回原任务、取消是否有明确回执、权限撤销后能否正确反馈。提交结果未知时先查询原请求，不自动重放可能产生费用或外部写入的操作。

接着阅读[任务与资源协作](./resources-and-tasks.md)，再增加跨应用交接。

## 加入联合工作区

应用可以独立开发和交付。需要纳入固定版本组合时，遵循[新增插件说明](https://github.com/future-props-lab/fpl-workspace/blob/main/docs/adding-plugins.md)，登记公开仓库及其依赖，并验证独立运行和组合流程。
