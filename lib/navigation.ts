import type { Folder, Node, Root } from 'fumadocs-core/page-tree';

// Keep published workshop URLs while presenting them inside the user guide.
// Apply the same grouping to each version without mutating the source tree.
export function organizeDocumentationTree(tree: Root): Root {
  function visit(node: Node): Node {
    if (node.type !== 'folder') return node;
    const children = node.children.map(visit);
    if (node.root !== 'version') return { ...node, children };
    const guides = children.find((child): child is Folder => child.type === 'folder' && child.name === '使用指南');
    const products = children.find((child): child is Folder => child.type === 'folder' && child.name === '产品指南');
    if (!guides || !products) return { ...node, children };
    const workflow = guides.children.filter((item) => item.type === 'page' && /\/workflows\/?$/.test(item.url));
    return {
      ...node,
      children: children.filter((child) => child !== products).map((child) => child === guides ? {
        ...guides,
        children: [
          ...guides.children.filter((item) => !workflow.includes(item)),
          products,
          ...(workflow.length ? [{ type: 'separator' as const, name: '项目工作流' }, ...workflow] : []),
        ],
      } : child),
    };
  }
  return { ...tree, children: tree.children.map(visit) };
}
