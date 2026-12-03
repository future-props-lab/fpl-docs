---
title: 联合开发工作区
description: 获取经过固定的版本组合，开始跨仓库开发。
---

## 获取代码

```sh
git clone --recurse-submodules https://github.com/future-props-lab/fpl-workspace.git
cd fpl-workspace
python3 scripts/workspace.py status
python3 scripts/workspace.py check
```

工作区管理脚本需要 Git 和 Python 3.10+。普通克隆后，可运行 `python3 scripts/workspace.py bootstrap` 初始化固定版本的直接子模块。

## 了解目录职责

总仓库维护插件地图、架构与联动验收；Core 和各工坊拥有独立仓库，负责自己的实现、接口、测试和发布说明。

`.gitmodules` 是直接子模块清单，gitlink 固定组合提交。`status` 查看相关版本，`check` 验证登记和固定版本；结构检查通过不代表业务功能已全部通过验收。

## 修改代码之前

先阅读目标仓库的 `AGENTS.md` 和相关文档。联合开发 Core 时遵循提供方文档中的源码依赖方式，不把本地相邻目录依赖带入正式发布。

- [完整工作区指南](https://github.com/future-props-lab/fpl-workspace/blob/main/docs/workspace-guide.md)
- [开发流程与热加载](https://github.com/future-props-lab/fpl-workspace/blob/main/docs/development.md)
- [联动验收入口](https://github.com/future-props-lab/fpl-workspace/blob/main/tests/integration/README.md)
