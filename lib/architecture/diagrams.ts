import type { Diagram } from './types';

type Sequence = Extract<Diagram, { type: 'sequence' }>;

function editFlow(scope: string, actors: [string, string, string], submit: string, write: string, result: string): Sequence {
  return {
    type: 'sequence', scope, title: scope, description: submit,
    legend: '实线为调用，虚线为返回。身份检查在宿主和业务入口完成。',
    actors: actors.map(title => ({ title, detail: title })),
    steps: [
      { from: 0, to: 1, label: submit },
      { from: 1, to: 2, label: write },
      { from: 2, to: 1, label: result, returned: true },
      { from: 1, to: 0, label: '返回本次请求结果', returned: true },
    ],
  };
}

export const diagrams = {
  'thought-edit': editFlow("笔记保存", ["笔记编辑器", "Thought 接口", "笔记存储"], "提交笔记操作与版本", "EditNote 按账号读取笔记", "保存正文与历史，返回新版本"),
  'visual-edit': editFlow("画布保存", ["视觉编辑器", "画布接口", "项目存储"], "提交画布操作", "ApplyCanvasOperations 比对请求回执与版本", "写入画布和操作回执"),
  'video-edit': editFlow("时间线编辑", ["剪辑编辑器", "时间线用例", "剪辑存储"], "提交时间线批次", "核对已处理批次及当前版本", "提交新的时间线"),
  'galgame-edit': editFlow("剧情编辑", ["剧情编辑器", "剧情接口", "剧情存储"], "提交剧情操作", "Store.Operations 检查旧回执与预期版本", "提交剧情与素材引用"),
  'presentation-edit': editFlow("文稿编辑", ["文稿编辑器", "项目接口", "演示存储"], "提交文稿操作", "Store.Edit 核对版本、应用操作", "返回保存后的文稿"),
  'annotation-edit': editFlow("字幕保存", ["标注编辑器", "文档接口", "标注存储"], "PUT 文档和预期版本", "按账号和项目校验版本", "返回新文档或冲突快照"),
} satisfies Record<string, Diagram>;
