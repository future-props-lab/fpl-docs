export type DiagramNode = { id: string; title: string; detail: string; x: number; y: number; href?: string; kind?: 'boundary' | 'store' | 'external' | 'component' };
export type DiagramEdge = { from: string; to: string; label: string; points: [number, number][]; labelAt: [number, number]; dashed?: boolean };
export type DiagramGroup = { title: string; x: number; y: number; width: number; height: number };
export type Diagram = {
  title: string; scope: string; description: string; legend: string;
} & ({
  type: 'structure'; width: number; height: number; nodes: DiagramNode[]; edges: DiagramEdge[]; groups?: DiagramGroup[];
} | {
  type: 'sequence'; actors: { title: string; detail: string; href?: string }[];
  steps: ({ from: number; to: number; label: string; returned?: boolean } | { note: string })[];
});
