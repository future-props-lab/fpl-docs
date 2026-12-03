---
title: 录音标注工坊
description: 切分录音、标注说话人并校对转录文本。
---

## 你可以做什么

| 能力 | 你可以做什么 |
| --- | --- |
| **波形与切分** | 导入录音，缩放、试听和调整片段范围。 |
| **说话人与情绪** | 维护说话人、多说话人及情绪标注。 |
| **转录与校对** | 语音识别接入、文本校对和多语言版本。 |
| **导出与交接** | 导出标注，复用对白片段并交接 Galgame。 |

**使用流程**：导入录音 → 波形切分 → 标注说话人与情绪 → 转录或校对文本 → 导出与交接。

<a id="showcase"></a>

## 开始使用

先阅读[快速开始](../guides/quick-start.md)，准备运行环境，再选择本工坊的源码入口：

```sh
git clone https://github.com/future-props-lab/audio-annotation.git
cd audio-annotation
pnpm run setup --desktop
pnpm --dir desktop start
```

桌面支持范围、安装状态与平台要求请核对[提供方桌面文档](https://github.com/future-props-lab/audio-annotation/blob/main/docs/desktop.md)。

## 深入了解

- [产品介绍与真实界面](https://github.com/future-props-lab/audio-annotation)
- [使用、运行与维护](https://github.com/future-props-lab/audio-annotation/blob/main/docs/usage-and-maintenance.md)
- [验收范围与验证记录](https://github.com/future-props-lab/audio-annotation/blob/main/docs/verification.md)

本页整理公开入口，具体命令、能力与接口以提供方当前文档为准。
