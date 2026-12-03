---
title: 应用接口
description: 独立应用的业务接口、公开调用入口与交接约定。
---

应用负责自己的项目结构和业务接口。接入前从对应提供方的运行维护说明确认服务入口、版本、鉴权和支持范围。

## 提供方入口

| 应用 | 运行与维护 | DSH 接入 |
| --- | --- | --- |
| 思绪工坊 | [使用与维护](https://github.com/future-props-lab/thought-workshop/blob/main/docs/usage-and-maintenance.md) | [插件接入](https://github.com/future-props-lab/thought-workshop/blob/main/docs/PLUGIN.zh.md) |
| 视觉创作工坊 | [使用与维护](https://github.com/future-props-lab/visual-workshop/blob/main/docs/usage-and-maintenance.md) | [插件接入](https://github.com/future-props-lab/visual-workshop/blob/main/docs/PLUGIN.zh.md) |
| 视频剪辑工坊 | [使用与维护](https://github.com/future-props-lab/video-editor/blob/main/docs/usage-and-maintenance.md) | [插件接入](https://github.com/future-props-lab/video-editor/blob/main/docs/PLUGIN.zh.md) |
| 演示工坊 | [使用与维护](https://github.com/future-props-lab/presentation-workshop/blob/main/docs/usage-and-maintenance.md) | [插件接入](https://github.com/future-props-lab/presentation-workshop/blob/main/docs/PLUGIN.zh.md) |
| Galgame 工坊 | [使用与维护](https://github.com/future-props-lab/galgame-workshop/blob/main/docs/usage-and-maintenance.md) | [插件接入](https://github.com/future-props-lab/galgame-workshop/blob/main/docs/PLUGIN.zh.md) |
| 录音标注工坊 | [使用与维护](https://github.com/future-props-lab/audio-annotation/blob/main/docs/usage-and-maintenance.md) | [插件接入](https://github.com/future-props-lab/audio-annotation/blob/main/docs/PLUGIN.zh.md) |

## 跨应用调用

应用间交接使用提供方公开接口和授权流程，不读取对方私有数据库。Core 提供应用授权及公共任务、资源能力；目标应用负责自己的业务权限与操作。

调用前确认目标版本支持所需能力，调用后保存回执。涉及第三方写入且结果未知时，先核对原操作状态，不盲目重试。

实现方式与恢复原则见[任务与资源协作](../development/resources-and-tasks.md)。
