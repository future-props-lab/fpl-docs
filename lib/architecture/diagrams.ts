import type { Diagram } from './types';

// Fixed-source diagrams: update together with the baseline in architecture.mdx.
export const diagrams = {
  "system-context": {
    "type": "structure",
    "title": "产品与公共能力",
    "scope": "系统总览",
    "description": "各工坊独立运行，通过 Core 复用公共能力。",
    "nodes": [
      {
        "id": "user",
        "title": "用户与开发者",
        "detail": "用户通过工坊界面完成工作；开发者通过公开接口接入产品。",
        "x": 30,
        "y": 30,
        "kind": "component"
      },
      {
        "id": "products",
        "title": "独立工坊",
        "detail": "六个工坊分别负责各自的产品功能，拥有独立业务数据。跨工坊协作通过接口和资源引用完成。",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/desktop/main.mjs",
        "kind": "boundary"
      },
      {
        "id": "core",
        "title": "FPL Core",
        "detail": "提供账号、模型执行、任务与资源能力。可以内嵌在工坊进程中，也可以作为独立服务运行。",
        "x": 330,
        "y": 230,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/fpl_core/host.py",
        "kind": "boundary"
      },
      {
        "id": "dsh",
        "title": "DSH 连接器",
        "detail": "把 Core 和产品能力登记为宿主工具，维护授权连接并转发调用。",
        "x": 30,
        "y": 230,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/src/index.ts",
        "kind": "component"
      },
      {
        "id": "provider",
        "title": "执行端",
        "detail": "模型供应商或本地执行器接收执行请求，完成推理和媒体处理。",
        "x": 630,
        "y": 230,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/models.py",
        "kind": "external"
      },
      {
        "id": "state",
        "title": "Core 存储",
        "detail": "保存 Core 的任务、事件和资源元数据；工坊业务数据由各工坊维护。",
        "x": 330,
        "y": 430,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/store.py",
        "kind": "store"
      }
    ],
    "edges": [
      {
        "to": "products",
        "label": "使用产品",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "user"
      },
      {
        "to": "core",
        "label": "调用公共能力",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            230
          ]
        ],
        "labelAt": [
          525,
          180
        ],
        "dashed": false,
        "from": "products"
      },
      {
        "to": "core",
        "label": "WebSocket",
        "points": [
          [
            260,
            274
          ],
          [
            330,
            274
          ]
        ],
        "labelAt": [
          295,
          256
        ],
        "dashed": false,
        "from": "dsh"
      },
      {
        "to": "provider",
        "label": "执行任务",
        "points": [
          [
            560,
            274
          ],
          [
            630,
            274
          ]
        ],
        "labelAt": [
          595,
          256
        ],
        "dashed": false,
        "from": "core"
      },
      {
        "to": "state",
        "label": "保存状态",
        "points": [
          [
            445,
            318
          ],
          [
            445,
            430
          ]
        ],
        "labelAt": [
          520,
          380
        ],
        "dashed": false,
        "from": "core"
      },
      {
        "to": "products",
        "label": "HTTP",
        "points": [
          [
            145,
            230
          ],
          [
            145,
            170
          ],
          [
            345,
            170
          ],
          [
            345,
            118
          ]
        ],
        "labelAt": [
          245,
          158
        ],
        "dashed": false,
        "from": "dsh"
      }
    ],
    "width": 900,
    "height": 550,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "desktop-runtime": {
    "type": "structure",
    "title": "单个桌面工坊的进程边界",
    "scope": "运行单元",
    "description": "以视觉工坊的桌面装配为例。业务 ASGI 组件和 CoreHost 位于产品 Python 进程内；虚线框表示进程边界。",
    "nodes": [
      {
        "id": "electron",
        "title": "Electron main",
        "detail": "runDesktop 管理生命周期",
        "x": 30,
        "y": 45,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/desktop/main.mjs",
        "kind": "component"
      },
      {
        "id": "ui",
        "title": "产品 React / Core UI",
        "detail": "浏览器窗口内的页面",
        "x": 30,
        "y": 245,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/web/src/app/entries/VisualApplication.tsx",
        "kind": "component"
      },
      {
        "id": "gateway",
        "title": "产品 gateway",
        "detail": "会话、CSRF 与请求分发",
        "x": 350,
        "y": 45,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/gateway.py",
        "kind": "boundary"
      },
      {
        "id": "business",
        "title": "产品业务组件",
        "detail": "项目、素材、渲染",
        "x": 350,
        "y": 245,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/service.py",
        "kind": "component"
      },
      {
        "id": "core",
        "title": "CoreHttp / CoreHost",
        "detail": "账号范围内的公共能力",
        "x": 670,
        "y": 245,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/fpl_core/http.py",
        "kind": "boundary"
      },
      {
        "id": "productdb",
        "title": "产品状态",
        "detail": "项目、计划与业务回执",
        "x": 350,
        "y": 445,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/model_ledger.py",
        "kind": "store"
      },
      {
        "id": "coredb",
        "title": "Core 状态",
        "detail": "执行任务、事件与原件",
        "x": 670,
        "y": 445,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/store.py",
        "kind": "store"
      }
    ],
    "edges": [
      {
        "to": "gateway",
        "label": "启动后端",
        "points": [
          [
            260,
            89
          ],
          [
            350,
            89
          ]
        ],
        "labelAt": [
          305,
          70
        ],
        "dashed": false,
        "from": "electron"
      },
      {
        "to": "gateway",
        "label": "本机 HTTP",
        "points": [
          [
            260,
            289
          ],
          [
            300,
            289
          ],
          [
            300,
            130
          ],
          [
            375,
            130
          ],
          [
            375,
            133
          ]
        ],
        "labelAt": [
          300,
          190
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "business",
        "label": "业务路由",
        "points": [
          [
            465,
            133
          ],
          [
            465,
            245
          ]
        ],
        "labelAt": [
          515,
          198
        ],
        "dashed": false,
        "from": "gateway"
      },
      {
        "to": "core",
        "label": "/v1/core 适配",
        "points": [
          [
            560,
            133
          ],
          [
            560,
            184
          ],
          [
            785,
            184
          ],
          [
            785,
            245
          ]
        ],
        "labelAt": [
          700,
          172
        ],
        "dashed": false,
        "from": "gateway"
      },
      {
        "to": "productdb",
        "label": "业务事务",
        "points": [
          [
            465,
            333
          ],
          [
            465,
            445
          ]
        ],
        "labelAt": [
          515,
          395
        ],
        "dashed": false,
        "from": "business"
      },
      {
        "to": "coredb",
        "label": "Core 持久化",
        "points": [
          [
            785,
            333
          ],
          [
            785,
            445
          ]
        ],
        "labelAt": [
          850,
          395
        ],
        "dashed": false,
        "from": "core"
      }
    ],
    "width": 940,
    "height": 565,
    "legend": "虚线框表示进程；箭头标注启动、HTTP 或内部调用；两个状态框表示不同的数据所有权。",
    "groups": [
      {
        "title": "产品 Python 进程：内部组件不是独立公网服务",
        "x": 330,
        "y": 5,
        "width": 590,
        "height": 548
      }
    ]
  },
  "dsh-runtime": {
    "type": "structure",
    "title": "DSH 连接到独立服务",
    "scope": "运行单元",
    "description": "这是与桌面内嵌模式不同的装配。连接器管理连接和生命周期，独立服务拥有业务状态。",
    "nodes": [
      {
        "id": "dsh",
        "title": "DSH 宿主",
        "detail": "ctx.dshCore / 产品工具",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/src/index.ts",
        "kind": "component"
      },
      {
        "id": "connection",
        "title": "CoreConnection",
        "detail": "配对与 WS 请求",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/src/connection.ts",
        "kind": "component"
      },
      {
        "id": "core",
        "title": "独立 Core 服务",
        "detail": "/v1/bridge、/v1/*",
        "x": 630,
        "y": 30,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/service.py",
        "kind": "boundary"
      },
      {
        "id": "plugin",
        "title": "工坊连接器",
        "detail": "applicationRequest",
        "x": 30,
        "y": 250,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/src/client.mjs",
        "kind": "component"
      },
      {
        "id": "app",
        "title": "独立工坊服务",
        "detail": "自己的身份与业务路由",
        "x": 330,
        "y": 250,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/gateway.py",
        "kind": "boundary"
      },
      {
        "id": "state",
        "title": "服务拥有的状态",
        "detail": "连接器不另存业务数据库",
        "x": 630,
        "y": 250,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/store.py",
        "kind": "store"
      }
    ],
    "edges": [
      {
        "to": "connection",
        "label": "公开方法",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "dsh"
      },
      {
        "to": "core",
        "label": "配对 WS",
        "points": [
          [
            560,
            74
          ],
          [
            630,
            74
          ]
        ],
        "labelAt": [
          595,
          56
        ],
        "dashed": false,
        "from": "connection"
      },
      {
        "to": "plugin",
        "label": "调用工具",
        "points": [
          [
            145,
            118
          ],
          [
            145,
            250
          ]
        ],
        "labelAt": [
          195,
          192
        ],
        "dashed": false,
        "from": "dsh"
      },
      {
        "to": "app",
        "label": "产品 HTTP",
        "points": [
          [
            260,
            294
          ],
          [
            330,
            294
          ]
        ],
        "labelAt": [
          295,
          276
        ],
        "dashed": false,
        "from": "plugin"
      },
      {
        "to": "state",
        "label": "持久化",
        "points": [
          [
            745,
            118
          ],
          [
            745,
            250
          ]
        ],
        "labelAt": [
          795,
          192
        ],
        "dashed": false,
        "from": "core"
      }
    ],
    "width": 900,
    "height": 380,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "thought-components": {
    "type": "structure",
    "title": "思绪：正文编辑与引用事务",
    "scope": "组件视图",
    "description": "展示一条主要业务路径的依赖；其余能力及完整组件清单见下方表格。节点可打开固定提交的实现。",
    "nodes": [
      {
        "id": "ui",
        "title": "ThoughtApplication",
        "detail": "前端、命令与本地输入",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/web/src/app/entries/ThoughtApplication.tsx",
        "kind": "component"
      },
      {
        "id": "http",
        "title": "mutations_http",
        "detail": "HTTP、授权后的业务入口",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/transport/mutations_http.py",
        "kind": "boundary"
      },
      {
        "id": "usecase",
        "title": "note_retention",
        "detail": "协调正文与素材引用",
        "x": 330,
        "y": 200,
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/note_retention.py",
        "kind": "boundary"
      },
      {
        "id": "rules",
        "title": "transform",
        "detail": "纯内容变换",
        "x": 30,
        "y": 390,
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/operations.py",
        "kind": "component"
      },
      {
        "id": "store",
        "title": "Notes / receipts",
        "detail": "笔记 CAS 与原操作回执",
        "x": 330,
        "y": 390,
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/notes.py",
        "kind": "store"
      },
      {
        "id": "resource",
        "title": "引用准备与确认",
        "detail": "prepare / record / abort",
        "x": 630,
        "y": 390,
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/note_retention.py",
        "kind": "component"
      }
    ],
    "edges": [
      {
        "to": "http",
        "label": "业务 HTTP",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "usecase",
        "label": "调用用例",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            200
          ]
        ],
        "labelAt": [
          495,
          160
        ],
        "dashed": false,
        "from": "http"
      },
      {
        "to": "rules",
        "label": "变换 / 校验",
        "points": [
          [
            390,
            288
          ],
          [
            390,
            330
          ],
          [
            145,
            330
          ],
          [
            145,
            390
          ]
        ],
        "labelAt": [
          235,
          318
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "读取 / 提交",
        "points": [
          [
            445,
            288
          ],
          [
            445,
            390
          ]
        ],
        "labelAt": [
          495,
          366
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "resource",
        "label": "准备 / 校验",
        "points": [
          [
            500,
            288
          ],
          [
            500,
            330
          ],
          [
            745,
            330
          ],
          [
            745,
            390
          ]
        ],
        "labelAt": [
          650,
          318
        ],
        "dashed": false,
        "from": "usecase"
      }
    ],
    "width": 900,
    "height": 510,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "video-components": {
    "type": "structure",
    "title": "视频：时间线规则与可替换端口",
    "scope": "组件视图",
    "description": "展示一条主要业务路径的依赖；其余能力及完整组件清单见下方表格。节点可打开固定提交的实现。",
    "nodes": [
      {
        "id": "ui",
        "title": "VideoApplication",
        "detail": "前端、命令与本地输入",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/web/src/app/entries/VideoApplication.tsx",
        "kind": "component"
      },
      {
        "id": "http",
        "title": "timeline HTTP",
        "detail": "HTTP、授权后的业务入口",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/transport/website/timeline.py",
        "kind": "boundary"
      },
      {
        "id": "usecase",
        "title": "EditTimeline",
        "detail": "协调规则与两个 Protocol",
        "x": 330,
        "y": 200,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/use_cases/edit_timeline.py",
        "kind": "boundary"
      },
      {
        "id": "rules",
        "title": "时间线规则",
        "detail": "apply / validate",
        "x": 30,
        "y": 390,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/rules/timeline_operations.py",
        "kind": "component"
      },
      {
        "id": "store",
        "title": "TimelineEdits",
        "detail": "CAS 与批次回执",
        "x": 330,
        "y": 390,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/timeline.py",
        "kind": "store"
      },
      {
        "id": "resource",
        "title": "TimelineAssets",
        "detail": "素材事实与写入准入",
        "x": 630,
        "y": 390,
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/timeline_media.py",
        "kind": "component"
      }
    ],
    "edges": [
      {
        "to": "http",
        "label": "业务 HTTP",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "usecase",
        "label": "调用用例",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            200
          ]
        ],
        "labelAt": [
          495,
          160
        ],
        "dashed": false,
        "from": "http"
      },
      {
        "to": "rules",
        "label": "变换 / 校验",
        "points": [
          [
            390,
            288
          ],
          [
            390,
            330
          ],
          [
            145,
            330
          ],
          [
            145,
            390
          ]
        ],
        "labelAt": [
          235,
          318
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "读取 / 提交",
        "points": [
          [
            445,
            288
          ],
          [
            445,
            390
          ]
        ],
        "labelAt": [
          495,
          366
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "resource",
        "label": "准备 / 校验",
        "points": [
          [
            500,
            288
          ],
          [
            500,
            330
          ],
          [
            745,
            330
          ],
          [
            745,
            390
          ]
        ],
        "labelAt": [
          650,
          318
        ],
        "dashed": false,
        "from": "usecase"
      }
    ],
    "width": 900,
    "height": 510,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "presentation-components": {
    "type": "structure",
    "title": "演示：文档操作与原子保存",
    "scope": "组件视图",
    "description": "展示一条主要业务路径的依赖；其余能力及完整组件清单见下方表格。节点可打开固定提交的实现。",
    "nodes": [
      {
        "id": "ui",
        "title": "PresentationApplication",
        "detail": "前端、命令与本地输入",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/web/src/app/entries/PresentationApplication.tsx",
        "kind": "component"
      },
      {
        "id": "http",
        "title": "projects HTTP",
        "detail": "HTTP、授权后的业务入口",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/transport/website/projects.py",
        "kind": "boundary"
      },
      {
        "id": "usecase",
        "title": "apply_operations",
        "detail": "重放、修订与候选文档",
        "x": 330,
        "y": 200,
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/operations.py",
        "kind": "boundary"
      },
      {
        "id": "rules",
        "title": "transform / follow_batch",
        "detail": "实体关系与连线修复",
        "x": 30,
        "y": 390,
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/operations.py",
        "kind": "component"
      },
      {
        "id": "store",
        "title": "Presentations.put",
        "detail": "文档与操作回执",
        "x": 330,
        "y": 390,
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/projects.py",
        "kind": "store"
      },
      {
        "id": "resource",
        "title": "ProjectAssets",
        "detail": "素材、引用与原件",
        "x": 630,
        "y": 390,
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/assets.py",
        "kind": "component"
      }
    ],
    "edges": [
      {
        "to": "http",
        "label": "业务 HTTP",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "usecase",
        "label": "调用用例",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            200
          ]
        ],
        "labelAt": [
          495,
          160
        ],
        "dashed": false,
        "from": "http"
      },
      {
        "to": "rules",
        "label": "实体变换",
        "points": [
          [
            390,
            288
          ],
          [
            390,
            330
          ],
          [
            145,
            330
          ],
          [
            145,
            390
          ]
        ],
        "labelAt": [
          235,
          318
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "put + 回执回调",
        "points": [
          [
            445,
            288
          ],
          [
            445,
            390
          ]
        ],
        "labelAt": [
          510,
          355
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "resource",
        "label": "素材校验",
        "points": [
          [
            560,
            434
          ],
          [
            630,
            434
          ]
        ],
        "labelAt": [
          595,
          416
        ],
        "dashed": false,
        "from": "store"
      }
    ],
    "width": 900,
    "height": 510,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "galgame-components": {
    "type": "structure",
    "title": "Galgame：实际剧情写入入口",
    "scope": "组件视图",
    "description": "展示一条主要业务路径的依赖；其余能力及完整组件清单见下方表格。节点可打开固定提交的实现。",
    "nodes": [
      {
        "id": "ui",
        "title": "GalgameApplication",
        "detail": "前端、命令与本地输入",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/web/src/app/entries/GalgameApplication.tsx",
        "kind": "component"
      },
      {
        "id": "http",
        "title": "projects HTTP",
        "detail": "HTTP、授权后的业务入口",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/transport/projects_http.py",
        "kind": "boundary"
      },
      {
        "id": "usecase",
        "title": "StoryWrites",
        "detail": "重放、变换与引用事务",
        "x": 330,
        "y": 200,
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/story_writes.py",
        "kind": "boundary"
      },
      {
        "id": "rules",
        "title": "operation_values",
        "detail": "剧情实体变换",
        "x": 30,
        "y": 390,
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/story/operation_values.py",
        "kind": "component"
      },
      {
        "id": "store",
        "title": "剧情记录 / receipts",
        "detail": "版本、快照和操作回执",
        "x": 330,
        "y": 390,
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/storage/models.py",
        "kind": "store"
      },
      {
        "id": "resource",
        "title": "引用协议",
        "detail": "prepare / commit_source",
        "x": 630,
        "y": 390,
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/story_writes.py",
        "kind": "component"
      }
    ],
    "edges": [
      {
        "to": "http",
        "label": "业务 HTTP",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "usecase",
        "label": "调用用例",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            200
          ]
        ],
        "labelAt": [
          495,
          160
        ],
        "dashed": false,
        "from": "http"
      },
      {
        "to": "rules",
        "label": "变换 / 校验",
        "points": [
          [
            390,
            288
          ],
          [
            390,
            330
          ],
          [
            145,
            330
          ],
          [
            145,
            390
          ]
        ],
        "labelAt": [
          235,
          318
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "读取 / 提交",
        "points": [
          [
            445,
            288
          ],
          [
            445,
            390
          ]
        ],
        "labelAt": [
          495,
          366
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "resource",
        "label": "准备 / 校验",
        "points": [
          [
            500,
            288
          ],
          [
            500,
            330
          ],
          [
            745,
            330
          ],
          [
            745,
            390
          ]
        ],
        "labelAt": [
          650,
          318
        ],
        "dashed": false,
        "from": "usecase"
      }
    ],
    "width": 900,
    "height": 510,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "annotation-components": {
    "type": "structure",
    "title": "录音标注：编辑规则与存储端口",
    "scope": "组件视图",
    "description": "展示一条主要业务路径的依赖；其余能力及完整组件清单见下方表格。节点可打开固定提交的实现。",
    "nodes": [
      {
        "id": "ui",
        "title": "AnnotationApplication",
        "detail": "前端、命令与本地输入",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/web/src/app/entries/AnnotationApplication.tsx",
        "kind": "component"
      },
      {
        "id": "http",
        "title": "business.routes",
        "detail": "HTTP、授权后的业务入口",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/routes/__init__.py",
        "kind": "boundary"
      },
      {
        "id": "usecase",
        "title": "EditDocument",
        "detail": "apply_revisioned_command",
        "x": 330,
        "y": 200,
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/use_cases/edit_document.py",
        "kind": "boundary"
      },
      {
        "id": "rules",
        "title": "rules.editing",
        "detail": "片段切分、合并与校验",
        "x": 30,
        "y": 390,
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/rules/editing.py",
        "kind": "component"
      },
      {
        "id": "store",
        "title": "DocumentEdits",
        "detail": "load / replay / commit",
        "x": 330,
        "y": 390,
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/use_cases/edit_document.py",
        "kind": "store"
      },
      {
        "id": "resource",
        "title": "SqlDocumentEdits",
        "detail": "通过 ProjectRecords 更新文档，并在同一事务中保存操作回执。",
        "x": 630,
        "y": 390,
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/storage/document_edits.py",
        "kind": "component"
      }
    ],
    "edges": [
      {
        "to": "http",
        "label": "业务 HTTP",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "usecase",
        "label": "调用用例",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            200
          ]
        ],
        "labelAt": [
          495,
          160
        ],
        "dashed": false,
        "from": "http"
      },
      {
        "to": "rules",
        "label": "transform",
        "points": [
          [
            390,
            288
          ],
          [
            390,
            330
          ],
          [
            145,
            330
          ],
          [
            145,
            390
          ]
        ],
        "labelAt": [
          235,
          318
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "依赖端口",
        "points": [
          [
            445,
            288
          ],
          [
            445,
            390
          ]
        ],
        "labelAt": [
          495,
          355
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "实现端口",
        "points": [
          [
            630,
            434
          ],
          [
            560,
            434
          ]
        ],
        "labelAt": [
          595,
          416
        ],
        "dashed": true,
        "from": "resource"
      }
    ],
    "width": 900,
    "height": 510,
    "legend": "实线表示业务调用；虚线表示 ProjectRecords 实现 DocumentEdits 端口。"
  },
  "visual-components": {
    "type": "structure",
    "title": "视觉：生成受理的三个协作端口",
    "scope": "组件视图",
    "description": "展示一条主要业务路径的依赖；其余能力及完整组件清单见下方表格。节点可打开固定提交的实现。",
    "nodes": [
      {
        "id": "ui",
        "title": "VisualApplication",
        "detail": "前端、命令与本地输入",
        "x": 30,
        "y": 30,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/web/src/app/entries/VisualApplication.tsx",
        "kind": "component"
      },
      {
        "id": "http",
        "title": "generation HTTP",
        "detail": "HTTP、授权后的业务入口",
        "x": 330,
        "y": 30,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/transport/generation_http.py",
        "kind": "boundary"
      },
      {
        "id": "usecase",
        "title": "GenerationIntake",
        "detail": "冻结计划、准备与提交",
        "x": 330,
        "y": 200,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/generation_intake.py",
        "kind": "boundary"
      },
      {
        "id": "rules",
        "title": "ReferenceDelivery",
        "detail": "补交待处理的引用",
        "x": 30,
        "y": 390,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/intake_ports.py",
        "kind": "component"
      },
      {
        "id": "store",
        "title": "GenerationIntakeStore",
        "detail": "计划与业务事务",
        "x": 330,
        "y": 390,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/intake_ports.py",
        "kind": "store"
      },
      {
        "id": "resource",
        "title": "GenerationPreparation",
        "detail": "模型、素材和准备回执",
        "x": 630,
        "y": 390,
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/intake_ports.py",
        "kind": "component"
      }
    ],
    "edges": [
      {
        "to": "http",
        "label": "业务 HTTP",
        "points": [
          [
            260,
            74
          ],
          [
            330,
            74
          ]
        ],
        "labelAt": [
          295,
          56
        ],
        "dashed": false,
        "from": "ui"
      },
      {
        "to": "usecase",
        "label": "调用用例",
        "points": [
          [
            445,
            118
          ],
          [
            445,
            200
          ]
        ],
        "labelAt": [
          495,
          160
        ],
        "dashed": false,
        "from": "http"
      },
      {
        "to": "rules",
        "label": "变换 / 校验",
        "points": [
          [
            390,
            288
          ],
          [
            390,
            330
          ],
          [
            145,
            330
          ],
          [
            145,
            390
          ]
        ],
        "labelAt": [
          235,
          318
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "store",
        "label": "读取 / 提交",
        "points": [
          [
            445,
            288
          ],
          [
            445,
            390
          ]
        ],
        "labelAt": [
          495,
          366
        ],
        "dashed": false,
        "from": "usecase"
      },
      {
        "to": "resource",
        "label": "准备 / 校验",
        "points": [
          [
            500,
            288
          ],
          [
            500,
            330
          ],
          [
            745,
            330
          ],
          [
            745,
            390
          ]
        ],
        "labelAt": [
          650,
          318
        ],
        "dashed": false,
        "from": "usecase"
      }
    ],
    "width": 900,
    "height": 510,
    "legend": "实线箭头表示调用或数据流；陶橙边框表示入口或关键用例，方角表示持久状态。"
  },
  "thought-save": {
    "type": "sequence",
    "title": "正文编辑：内容、回执与引用一起提交",
    "scope": "运行视图",
    "description": "正式 HTTP 路径由 note_retention 自行协调 transform 与持久化；不会再调用另一套 operations.apply_operations。",
    "actors": [
      {
        "title": "编辑器",
        "detail": "原命令与笔记 revision"
      },
      {
        "title": "note_retention",
        "detail": "受理编辑命令",
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/note_retention.py#L144"
      },
      {
        "title": "Notes / receipts",
        "detail": "持久化与重放",
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/notes.py"
      },
      {
        "title": "引用协议",
        "detail": "资源准备与决策",
        "href": "https://github.com/future-props-lab/thought-workshop/blob/0c46a0fac83f412088ac5c5934145035bcf98888/python/fpl_thought/business/note_retention.py"
      }
    ],
    "steps": [
      {
        "from": 0,
        "to": 1,
        "label": "POST notes/{id}/operations",
        "returned": false
      },
      {
        "from": 1,
        "to": 2,
        "label": "读取笔记与原请求回执",
        "returned": false
      },
      {
        "from": 2,
        "to": 1,
        "label": "当前快照或已保存结果",
        "returned": true
      },
      {
        "note": "已有回执 → 返回原结果；修订冲突 → 返回冲突，以下仅是新命令成功路径"
      },
      {
        "from": 1,
        "to": 1,
        "label": "transform 与引用校验",
        "returned": false
      },
      {
        "from": 1,
        "to": 3,
        "label": "prepare：固定源修订和素材",
        "returned": false
      },
      {
        "from": 3,
        "to": 1,
        "label": "准备回执",
        "returned": true
      },
      {
        "from": 1,
        "to": 2,
        "label": "Notes.put(commit=False) + record",
        "returned": false
      },
      {
        "from": 1,
        "to": 3,
        "label": "record：写入同一会话",
        "returned": false
      },
      {
        "note": "单次 session.commit：笔记、操作回执、引用决策一起提交"
      },
      {
        "from": 1,
        "to": 0,
        "label": "返回 ThoughtNoteOut",
        "returned": true
      },
      {
        "note": "提交前失败：rollback + abort；提交结果未知时核对原回执"
      }
    ],
    "legend": "从上向下读取；实线为请求 / 调用，虚线为返回；横条说明分支或事务边界。"
  },
  "video-render": {
    "type": "sequence",
    "title": "成片导出：预检、冻结与异步交付",
    "scope": "运行视图",
    "description": "RenderDelivery 与渲染组件的往返在一行内概括；真实执行不是创建请求内的一次同步调用。",
    "actors": [
      {
        "title": "编辑器",
        "detail": "时间线与预检指纹"
      },
      {
        "title": "RenderRequests",
        "detail": "创建业务任务",
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/render_requests.py"
      },
      {
        "title": "Preflight / DB",
        "detail": "预检与持久化",
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/render_preflight.py"
      },
      {
        "title": "RenderDelivery",
        "detail": "后台交付",
        "href": "https://github.com/future-props-lab/video-editor/blob/85685fd2690684e650018776dfaf4d67dfb6d147/python/fpl_video/editor/render_delivery.py"
      }
    ],
    "steps": [
      {
        "from": 0,
        "to": 2,
        "label": "renders/preflight",
        "returned": false
      },
      {
        "from": 2,
        "to": 0,
        "label": "ready + fingerprint",
        "returned": true
      },
      {
        "from": 0,
        "to": 1,
        "label": "POST renders：修订与指纹",
        "returned": false
      },
      {
        "from": 1,
        "to": 2,
        "label": "查询已有请求；重新预检",
        "returned": false
      },
      {
        "note": "已有任务 → 返回原回执；指纹变化 → preview_stale；未就绪 → render_not_ready"
      },
      {
        "from": 1,
        "to": 2,
        "label": "冻结时间线、素材摘要、范围",
        "returned": false
      },
      {
        "note": "同一事务写入 VideoEditorTask 与 VideoRenderDispatch"
      },
      {
        "from": 1,
        "to": 0,
        "label": "返回业务 task ID",
        "returned": true
      },
      {
        "from": 3,
        "to": 2,
        "label": "读取 dispatch，提交并跟踪渲染",
        "returned": false
      },
      {
        "from": 3,
        "to": 2,
        "label": "保存渲染回执与输出",
        "returned": false
      },
      {
        "from": 0,
        "to": 1,
        "label": "GET renders/{task_id}",
        "returned": false
      },
      {
        "from": 1,
        "to": 0,
        "label": "持久状态与结果",
        "returned": true
      }
    ],
    "legend": "从上向下读取；实线为请求 / 调用，虚线为返回；横条说明分支或事务边界。"
  },
  "presentation-edit": {
    "type": "sequence",
    "title": "原生文档编辑：规则与 CAS",
    "scope": "运行视图",
    "description": "同一编辑事务维护实体关系，不能由元素、组和连线模块各自保存一份不一致的文档。",
    "actors": [
      {
        "title": "编辑器",
        "detail": "元素、组与连线命令"
      },
      {
        "title": "apply_operations",
        "detail": "命令协调",
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/operations.py"
      },
      {
        "title": "transform",
        "detail": "实体与连线规则",
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/operations.py#L18"
      },
      {
        "title": "Presentations",
        "detail": "文档与引用提交",
        "href": "https://github.com/future-props-lab/presentation-workshop/blob/2de3cf8270fd7fc7719d2f1acf36e09dedd63d22/python/fpl_presentation/business/projects.py"
      }
    ],
    "steps": [
      {
        "from": 0,
        "to": 1,
        "label": "POST projects/{id}/operations",
        "returned": false
      },
      {
        "from": 1,
        "to": 3,
        "label": "get + replay 原请求",
        "returned": false
      },
      {
        "from": 3,
        "to": 1,
        "label": "文档或已保存结果",
        "returned": true
      },
      {
        "note": "已重放 → 返回原结果；修订不符 → revision_conflict"
      },
      {
        "from": 1,
        "to": 2,
        "label": "变换实体、修复 ID 和引用",
        "returned": false
      },
      {
        "from": 2,
        "to": 2,
        "label": "follow_batch 更新连线",
        "returned": false
      },
      {
        "from": 2,
        "to": 1,
        "label": "候选 PresentationProjectPut",
        "returned": true
      },
      {
        "note": "锁定元素或连线路径超限 → 拒绝命令，保留编辑器输入"
      },
      {
        "from": 1,
        "to": 3,
        "label": "put + record_operation 回调",
        "returned": false
      },
      {
        "note": "文档保存与回执同事务；并发 CAS 失败后再次检查原回执"
      },
      {
        "from": 3,
        "to": 0,
        "label": "返回新文档与 revision",
        "returned": true
      }
    ],
    "legend": "从上向下读取；实线为请求 / 调用，虚线为返回；横条说明分支或事务边界。"
  },
  "galgame-handoff": {
    "type": "sequence",
    "title": "Galgame 到视频工坊：以目标回执完成交接",
    "scope": "运行视图",
    "description": "VideoHandoff 节点概括目标授权与传输适配，不表示可以直接读取视频工坊数据库。",
    "actors": [
      {
        "title": "调用方",
        "detail": "剧情版本与交接请求"
      },
      {
        "title": "业务受理",
        "detail": "enqueue_handoff",
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/handoffs/handoff_jobs.py"
      },
      {
        "title": "HandoffRunner",
        "detail": "渲染、打包与交付",
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/handoffs/handoff_runner.py"
      },
      {
        "title": "VideoHandoff",
        "detail": "授权跨产品调用",
        "href": "https://github.com/future-props-lab/galgame-workshop/blob/2493ecc66a1142241300e2014cae98b34e39a759/python/fpl_galgame/business/handoffs/handoff_transfer.py"
      }
    ],
    "steps": [
      {
        "from": 0,
        "to": 1,
        "label": "POST video-editor-handoffs",
        "returned": false
      },
      {
        "from": 1,
        "to": 0,
        "label": "持久 task ID",
        "returned": true
      },
      {
        "from": 2,
        "to": 1,
        "label": "读取待交接任务",
        "returned": false
      },
      {
        "from": 2,
        "to": 2,
        "label": "准备渲染产物与交接包",
        "returned": false
      },
      {
        "from": 2,
        "to": 3,
        "label": "publish：交给目标视频工坊",
        "returned": false
      },
      {
        "from": 3,
        "to": 2,
        "label": "目标接收回执",
        "returned": true
      },
      {
        "note": "必须确认目标接受结果；本地文件生成不能替代目标回执"
      },
      {
        "from": 2,
        "to": 1,
        "label": "保存交接结果与本地状态",
        "returned": false
      },
      {
        "from": 0,
        "to": 1,
        "label": "GET handoffs/{task_id}",
        "returned": false
      },
      {
        "from": 1,
        "to": 0,
        "label": "当前交接回执",
        "returned": true
      },
      {
        "note": "网络结果未知：保留原任务并核对；不能自动创建新的交接请求"
      }
    ],
    "legend": "从上向下读取；实线为请求 / 调用，虚线为返回；横条说明分支或事务边界。"
  },
  "annotation-edit": {
    "type": "sequence",
    "title": "标注编辑：重放、变换与原子提交",
    "scope": "运行视图",
    "description": "该端口的重放返回原操作结果；视频 TimelineEdits 的重放返回当前快照，两者不能共用同一种客户端假设。",
    "actors": [
      {
        "title": "编辑器",
        "detail": "片段操作命令"
      },
      {
        "title": "EditDocument",
        "detail": "命令用例",
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/use_cases/edit_document.py"
      },
      {
        "title": "DocumentEdits",
        "detail": "存储端口",
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/use_cases/edit_document.py"
      },
      {
        "title": "transform",
        "detail": "标注规则",
        "href": "https://github.com/future-props-lab/audio-annotation/blob/a953dbc06434baaccdbf664716cba1cc6c026617/python/fpl_annotation/business/rules/editing.py"
      }
    ],
    "steps": [
      {
        "from": 0,
        "to": 1,
        "label": "POST document/operations",
        "returned": false
      },
      {
        "from": 1,
        "to": 2,
        "label": "load / replay",
        "returned": false
      },
      {
        "from": 2,
        "to": 1,
        "label": "当前文档或原结果",
        "returned": true
      },
      {
        "note": "存在原回执 → 返回原操作结果；没有回执才继续比较 revision"
      },
      {
        "from": 1,
        "to": 3,
        "label": "transform：切分 / 合并 / 编辑",
        "returned": false
      },
      {
        "from": 3,
        "to": 1,
        "label": "校验后的候选文档",
        "returned": true
      },
      {
        "from": 1,
        "to": 2,
        "label": "commit：CAS + 操作回执",
        "returned": false
      },
      {
        "note": "CAS 竞争失败：再次检查原回执；没有回执则返回修订冲突"
      },
      {
        "from": 2,
        "to": 0,
        "label": "原子提交后的文档",
        "returned": true
      }
    ],
    "legend": "从上向下读取；实线为请求 / 调用，虚线为返回；横条说明分支或事务边界。"
  },
  "visual-generation": {
    "type": "sequence",
    "title": "视觉生成：准备计划与结果交付",
    "scope": "运行视图",
    "description": "Store / Preparation、Core 适配与执行为阅读用的分组；内部符号和各层状态归属见本页组件表。",
    "actors": [
      {
        "title": "业务 API",
        "detail": "项目与输入"
      },
      {
        "title": "GenerationIntake",
        "detail": "受理与冻结",
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/generation_intake.py"
      },
      {
        "title": "Store / Preparation",
        "detail": "持久计划与准备端口",
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/intake_ports.py"
      },
      {
        "title": "Core 适配与执行",
        "detail": "原任务与模型结果",
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/core_models.py#L42"
      },
      {
        "title": "GenerationOutput",
        "detail": "结果校验与业务落库",
        "href": "https://github.com/future-props-lab/visual-workshop/blob/11a81eccff38e169dfe4cb46e0af3569b14bf5de/python/fpl_visual/workshop/generation/generation_output.py"
      }
    ],
    "steps": [
      {
        "from": 0,
        "to": 1,
        "label": "create_task / create_batch",
        "returned": false
      },
      {
        "from": 1,
        "to": 2,
        "label": "补交引用；model / assets / resolve",
        "returned": false
      },
      {
        "from": 1,
        "to": 2,
        "label": "start(plan) → prepare(plan)",
        "returned": false
      },
      {
        "from": 1,
        "to": 2,
        "label": "commit：保存并激活业务任务",
        "returned": false
      },
      {
        "note": "准备失败可 abort；已激活但响应未知的提交不能被当成未执行"
      },
      {
        "from": 2,
        "to": 3,
        "label": "CoreDispatch 保存发送意图后 submit",
        "returned": false
      },
      {
        "from": 3,
        "to": 2,
        "label": "Core task ID / 状态 / 资源",
        "returned": true
      },
      {
        "note": "发送结果未知 → uncertain；核对原请求，不创建新的付费任务"
      },
      {
        "from": 2,
        "to": 4,
        "label": "GenerationRunner 组织结果发布",
        "returned": false
      },
      {
        "from": 4,
        "to": 3,
        "label": "受控下载原件",
        "returned": false
      },
      {
        "from": 3,
        "to": 4,
        "label": "结果字节与校验信息",
        "returned": true
      },
      {
        "from": 4,
        "to": 4,
        "label": "校验并保存输出与素材关系",
        "returned": false
      }
    ],
    "legend": "从上向下读取；实线为请求 / 调用，虚线为返回；横条说明分支或事务边界。"
  },
  "task-recovery": {
    "type": "structure",
    "title": "执行中断后的恢复分支",
    "scope": "状态视图",
    "description": "只展示 Store.recover 与 Runtime 的主要恢复路径。集成任务有专门的 unknown_result 分支；不是所有任务都经过 processing。",
    "nodes": [
      {
        "id": "active",
        "title": "running / processing",
        "detail": "启动恢复或执行被中断",
        "x": 330,
        "y": 20,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/store.py#L165",
        "kind": "boundary"
      },
      {
        "id": "recoverable",
        "title": "recoverable",
        "detail": "已有供应商 ID 或结果 URL",
        "x": 30,
        "y": 220,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/store.py#L165",
        "kind": "component"
      },
      {
        "id": "interrupted",
        "title": "interrupted",
        "detail": "没有可靠回执；保留错误",
        "x": 630,
        "y": 220,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/store.py#L165",
        "kind": "component"
      },
      {
        "id": "running",
        "title": "running",
        "detail": "恢复原任务的执行 / 查询",
        "x": 30,
        "y": 420,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/runtime.py",
        "kind": "component"
      },
      {
        "id": "completed",
        "title": "completed",
        "detail": "保存持久结果",
        "x": 330,
        "y": 420,
        "href": "https://github.com/future-props-lab/fpl-core/blob/c23a283bc543178af745a3b5ad185c47fb47a5a8/python/dsh_core_worker/runtime.py",
        "kind": "store"
      }
    ],
    "edges": [
      {
        "to": "recoverable",
        "label": "存在执行回执",
        "points": [
          [
            390,
            108
          ],
          [
            390,
            160
          ],
          [
            145,
            160
          ],
          [
            145,
            220
          ]
        ],
        "labelAt": [
          240,
          148
        ],
        "dashed": false,
        "from": "active"
      },
      {
        "to": "interrupted",
        "label": "无可靠回执",
        "points": [
          [
            500,
            108
          ],
          [
            500,
            160
          ],
          [
            745,
            160
          ],
          [
            745,
            220
          ]
        ],
        "labelAt": [
          650,
          148
        ],
        "dashed": false,
        "from": "active"
      },
      {
        "to": "running",
        "label": "调度原任务",
        "points": [
          [
            145,
            308
          ],
          [
            145,
            420
          ]
        ],
        "labelAt": [
          210,
          368
        ],
        "dashed": false,
        "from": "recoverable"
      },
      {
        "to": "completed",
        "label": "成功完成",
        "points": [
          [
            260,
            464
          ],
          [
            330,
            464
          ]
        ],
        "labelAt": [
          295,
          446
        ],
        "dashed": false,
        "from": "running"
      }
    ],
    "width": 900,
    "height": 540,
    "legend": "箭头是带条件的状态变化；未画出的失败、显式取消与本地恢复分支见下方规则及源码。"
  }
} satisfies Record<string, Diagram>;
