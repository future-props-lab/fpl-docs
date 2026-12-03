---
title: 认识公共 Core
description: 了解各个工坊共享的模型、智能体、任务与资源能力。
---

FPL Core 是工坊的公共能力层。桌面产品内嵌 Core；公共 Python 包、公共 UI 和桌面运行库由 Core 仓库维护。

## Core 提供什么

- **模型与供应商**：公共模型配置、本地模型与供应商接入。
- **编程智能体**：将已配置的智能体带入具体创作流程。
- **任务与资源**：组织任务状态、结果与受控资源引用。
- **工具与集成**：通过公开 API、MCP 和 Skill 连接可用能力。

## 工坊保留什么

项目结构、创作流程、素材及业务数据由各工坊负责。公共能力不替代工坊的业务实现，跨工坊交接以提供方公开流程和权限边界为准。

## 安装与使用

普通用户从工坊入口开始，桌面安装脚本自动准备锁定的 Core 版本。需要开发公共能力时，进入[联合开发工作区](../development/workspace.md)。

## 权威参考

- [FPL Core 仓库](https://github.com/future-props-lab/fpl-core)
- [Core API 与公开契约](https://github.com/future-props-lab/fpl-core/blob/main/docs/api.md)
- [Core 能力范围](https://github.com/future-props-lab/fpl-core/blob/main/docs/scope.md)
- [Core 存储约定](https://github.com/future-props-lab/fpl-core/blob/main/docs/storage.md)
