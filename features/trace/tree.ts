import type { Edge, Row } from "../stage/scene.ts";
import type { TreeValues } from "./lesson.ts";

export type TreeNode = { id: number; value: number; left: TreeNode | null; right: TreeNode | null };

const createNode = (id: number, value: number): TreeNode => ({ id, value, left: null, right: null });

// Joins values that are listed level by level, with null for a missing child.
export function toTree(values: TreeValues): TreeNode {
  const nodes = values.map((value, i) => (value === null ? null : createNode(i, value)));
  nodes.forEach((node, i) => {
    if (!node) return;
    node.left = nodes[2 * i + 1] ?? null;
    node.right = nodes[2 * i + 2] ?? null;
  });
  return nodes[0]!;
}

// The way back, to compare two trees.
export function fromTree(root: TreeNode | null): unknown {
  return root && [root.value, fromTree(root.left), fromTree(root.right)];
}

// Adds numbers one after another, smaller ones to the left.
export function toSearchTree(values: number[]): TreeNode {
  const root = createNode(0, values[0]);
  values.slice(1).forEach((value, i) => addToSearchTree(root, value, i + 1));
  return root;
}

export function addToSearchTree(root: TreeNode, value: number, id: number) {
  let node = root;
  while (true) {
    const side = value < node.value ? "left" : "right";
    const next = node[side];
    if (!next) return (node[side] = createNode(id, value));
    node = next;
  }
}

export function listNodes(root: TreeNode | null): TreeNode[] {
  return root ? [...listNodes(root.left), root, ...listNodes(root.right)] : [];
}

const depthOf = (node: TreeNode | null): number => (node ? 1 + Math.max(depthOf(node.left), depthOf(node.right)) : 0);

const MOST_LEVELS = 5;

// Explains why these numbers do not make a search tree that fits on screen.
export function checkSearchTree(values: number[]) {
  const twice = values.find((value, i) => values.indexOf(value) < i);
  if (twice !== undefined) return `${twice} is there twice. Use each number once.`;
  if (depthOf(toSearchTree(values)) > MOST_LEVELS) return `This tree has more than ${MOST_LEVELS} levels. Mix the order of the numbers.`;
}

type Marks = {
  title?: string;
  active?: TreeNode[];
  done?: TreeNode[];
  out?: TreeNode[];
  focus?: TreeNode[];
  path?: TreeNode[]; // the edge above each of these is highlighted
  good?: TreeNode[]; // the same, in green
  badges?: Map<TreeNode, string>;
  hidden?: TreeNode; // keeps its place, but is not drawn yet
};

// Draws a tree. Each node has its own column, in order from left to right.
export function treeRow(root: TreeNode, marks: Marks = {}): Row {
  const { title, active, done, out, focus, path = [], good = [], badges, hidden } = marks;
  const places = new Map<TreeNode, [number, number]>();
  const place = (node: TreeNode | null, level: number) => {
    if (!node) return;
    place(node.left, level + 1);
    places.set(node, [places.size, level]);
    place(node.right, level + 1);
  };
  place(root, 0);
  const nodes = [...places.keys()].filter((node) => node !== hidden).toSorted((a, b) => a.id - b.id);
  const indexesOf = (some?: TreeNode[]) => some?.map((node) => nodes.indexOf(node)).filter((i) => i >= 0);
  const edges = nodes.flatMap((node, from) =>
    [node.left, node.right].flatMap((child): Edge[] =>
      child && child !== hidden
        ? [{ from, to: nodes.indexOf(child), tone: path.includes(child) ? "active" : good.includes(child) ? "done" : undefined }]
        : [],
    ),
  );
  return {
    title,
    look: "graph",
    cells: nodes.map(({ value }) => value),
    ids: nodes.map(({ id }) => id),
    places: nodes.map((node) => places.get(node)!),
    edges,
    active: indexesOf(active),
    done: indexesOf(done),
    out: indexesOf(out),
    focus: indexesOf(focus),
    badges: badges && nodes.map((node) => badges.get(node) ?? null),
  };
}
