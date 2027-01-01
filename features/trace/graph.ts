import type { Edge, Row } from "../stage/scene.ts";

export const countNodes = (edges: number[][]) => Math.max(...edges.flatMap(([a, b]) => [a, b])) + 1;

// The neighbours of every node. In a directed graph only the ones it leads to.
export function toNeighbours(edges: number[][], directed = false): number[][] {
  const graph: number[][] = Array.from({ length: countNodes(edges) }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    if (!directed) graph[b].push(a);
  }
  return graph;
}

// The same with weights: every neighbour is [node, weight].
export function toWeighted(edges: number[][]): [number, number][][] {
  const graph: [number, number][][] = Array.from({ length: countNodes(edges) }, () => []);
  for (const [a, b, weight] of edges) {
    graph[a].push([b, weight]);
    graph[b].push([a, weight]);
  }
  return graph;
}

export const checkNode = (edges: number[][], node: number) =>
  node >= countNodes(edges) ? `Node ${node} is not in the graph. The last one is ${countNodes(edges) - 1}.` : undefined;

const HEIGHT = 3.1; // in levels

// Nodes stand on an oval, so no line can pass through another node. The oval is
// turned a little, and the numbers grow from left to right.
export function graphPlaces(count: number): [number, number][] {
  const columns = Math.max(2.6, count * 0.66);
  return Array.from({ length: count }, (_, i): [number, number] => {
    const angle = ((i + 0.3) * 2 * Math.PI) / count;
    return [((1 - Math.cos(angle)) / 2) * columns, ((1 - Math.sin(angle)) / 2) * HEIGHT];
  }).toSorted((a, b) => a[0] - b[0]);
}

type Marks = Pick<Row, "title" | "active" | "done" | "out" | "focus" | "badges" | "directed"> & {
  path?: number[][]; // highlighted edges
  good?: number[][]; // green edges
};

export function graphRow(edges: number[][], { path = [], good = [], ...marks }: Marks = {}): Row {
  const count = countNodes(edges);
  const isIn = (list: number[][], a: number, b: number) =>
    list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return {
    look: "graph",
    cells: Array.from({ length: count }, (_, i) => i),
    ids: Array.from({ length: count }, (_, i) => i),
    places: graphPlaces(count),
    edges: edges.map(([from, to, label]): Edge => ({
      from,
      to,
      label,
      tone: isIn(path, from, to) ? "active" : isIn(good, from, to) ? "done" : undefined,
    })),
    ...marks,
  };
}
