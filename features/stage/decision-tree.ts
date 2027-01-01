import type { Cell, Scene } from "./scene.ts";

export type TreeNode = { key: string; label: string; x: number; depth: number; parent?: string; firstStep: number };

const MAX_NODES = 26;
const keyOf = (cells: Cell[]) => cells.join(",");

// Every list of choices is a path from the top: 1, 3 sits below 1. So the steps
// of a backtracking lesson already hold the whole tree.
export function buildTree(scenes: Scene[], rowIndex: number) {
  const nodes = new Map<string, TreeNode>([["", { key: "", label: "start", x: 0, depth: 0, firstStep: 0 }]]);
  const path = scenes.map(({ rows }) => keyOf(rows[rowIndex]?.cells ?? []));

  scenes.forEach(({ rows }, step) => {
    const cells = rows[rowIndex]?.cells ?? [];
    cells.forEach((cell, i) => {
      const key = keyOf(cells.slice(0, i + 1));
      if (nodes.has(key)) return;
      nodes.set(key, { key, label: String(cell), x: 0, depth: i + 1, parent: keyOf(cells.slice(0, i)), firstStep: step });
    });
  });
  if (nodes.size > MAX_NODES) return null;

  // Leaves are spread evenly, and each parent stands over the middle of its children.
  const all = [...nodes.values()];
  let leaves = 0;
  const position = (node: TreeNode): number => {
    const children = all.filter(({ parent }) => parent === node.key);
    node.x = children.length
      ? children.reduce((sum, child) => sum + position(child), 0) / children.length
      : leaves++ + 0.5;
    return node.x;
  };
  position(all[0]);
  all.forEach((node) => (node.x /= leaves));
  return { nodes: all, path, depth: Math.max(...all.map(({ depth }) => depth)) };
}
