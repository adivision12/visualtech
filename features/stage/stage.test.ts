import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSearchContent } from "../searching/content.ts";
import { createBinarySearchStory } from "../searching/story.ts";
import { toScenes as toSearchScenes } from "../searching/scenes.ts";
import { sortAlgorithms, type SortSlug } from "../sorting/algorithms.ts";
import { loadSortContent } from "../sorting/content.ts";
import { createSortStory } from "../sorting/story.ts";
import { toScenes as toSortScenes } from "../sorting/scenes.ts";
import { graphRow } from "../trace/graph.ts";
import { createTraceStory } from "../trace/lesson.ts";
import { allTraceLessons } from "../trace/find-lesson.ts";
import { toScenes as toTraceScenes } from "../trace/scenes.ts";
import { buildTree } from "./decision-tree.ts";
import { createLayout } from "./layout.ts";
import type { Row, Scene } from "./scene.ts";
import { trackBlocks } from "./track.ts";

const search = loadSearchContent();
const all: Record<string, Scene[]> = {
  "binary-search": toSearchScenes(search.example.values, search.example.target, createBinarySearchStory(search).steps),
  ...Object.fromEntries(
    Object.keys(sortAlgorithms).map((slug) => [slug, toSortScenes(createSortStory(slug as SortSlug, loadSortContent(slug as SortSlug)).steps)]),
  ),
  ...Object.fromEntries(
    Object.entries(allTraceLessons()).map(([slug, lesson]) => [slug, toTraceScenes(createTraceStory(lesson).steps)]),
  ),
};
const phoneToDesktop = [280, 420, 860];

const scene = (cells: Row["cells"], extra: Partial<Row> = {}): Scene => ({ rows: [{ cells, ...extra }], bubble: "" });
const idsOf = (scenes: Scene[]) => trackBlocks(scenes).map(([row]) => row.map(({ id }) => id));

test("swapped values keep their blocks", () => {
  const [before, after] = idsOf([scene([3, 1, 2]), scene([2, 1, 3])]);
  assert.deepEqual(after, before.toReversed());
});

test("equal values do not trade places without a reason", () => {
  const [before, after] = idsOf([scene([1, 1, 2]), scene([1, 1, 3])]);
  assert.deepEqual(after, before);
});

test("a disc keeps its block when it changes pegs", () => {
  const pegs = (a: number[], b: number[]): Scene => ({
    rows: [{ look: "pegs", cells: a }, { look: "pegs", cells: b }],
    bubble: "",
  });
  const [before, after] = trackBlocks([pegs([2, 1], []), pegs([2], [1])]);
  assert.equal(after[1][0].id, before[0][1].id);
});

test("a copied value knows where it came from", () => {
  const map = (cells: string[]): Scene => ({
    rows: [{ cells: [7, 5], active: [1] }, { cells, look: "chips" }],
    bubble: "",
  });
  const steps = trackBlocks([map([]), map(["5 → 1"])]);
  assert.deepEqual(steps[1][1][0].from, { row: 0, index: 1 });
});

test("a decision tree puts each choice under the one before it", () => {
  const tree = buildTree([scene([]), scene([1]), scene([1, 2]), scene([3])], 0)!;
  assert.deepEqual(tree.nodes.map(({ key, parent }) => [key, parent]), [["", undefined], ["1", ""], ["1,2", "1"], ["3", ""]]);
  assert.equal(buildTree(Array.from({ length: 40 }, (_, i) => scene([i])), 0), null);
});

test("the pointer to a table stops above its numbers", () => {
  const cells = Array.from({ length: 12 }, (_, i) => i);
  const names = { rows: ["", "a", "b"], columns: ["", "x", "y", "z"] };
  const row: Row = { cells, columns: 4, names, active: [10], from: [5, 6] };
  for (const width of phoneToDesktop) {
    const { rows, bubble } = createLayout([{ rows: [row], bubble: "1 + 2" }], width).at(0);
    const end = Number(bubble.arrows[0].split(" ").at(-1));
    assert.ok(end < Math.min(...rows[0].names.map(({ y }) => y)));
    assert.equal(rows[0].arrows.length, 2);
    assert.deepEqual(rows[0].names.filter(({ isActive }) => isActive).map(({ text }) => text), ["y", "b"]);
    assert.ok(rows[0].names.every(({ x }) => x > 0 && x < width));
  }
});

test("a worked out number is not drawn as a copy of an equal one", () => {
  const step = (last: number | ""): Scene => ({
    rows: [{ cells: [2, last], ids: [0, 1], from: last === "" ? [] : [0], active: [1] }, { cells: [3], active: [0] }],
    bubble: "",
  });
  assert.equal(trackBlocks([step(""), step(3)])[1][0][1].from, undefined);
});

test("no line of a graph passes through another node", () => {
  for (let count = 3; count <= 8; count++) {
    const all = Array.from({ length: count }, (_, a) => Array.from({ length: count }, (_, b) => [a, b])).flat();
    const row = graphRow(all.filter(([a, b]) => a < b));
    for (const width of phoneToDesktop) {
      const { boxes } = createLayout([{ rows: [row], bubble: "" }], width).at(0).rows[0];
      const middles = boxes.map((box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 }));
      for (const { from, to } of row.edges!) {
        const [a, b] = [middles[from], middles[to]];
        middles.forEach((node, i) => {
          if (i === from || i === to) return;
          const distance = Math.abs((b.x - a.x) * (a.y - node.y) - (a.x - node.x) * (b.y - a.y)) / Math.hypot(b.x - a.x, b.y - a.y);
          const along = ((node.x - a.x) * (b.x - a.x) + (node.y - a.y) * (b.y - a.y)) / Math.hypot(b.x - a.x, b.y - a.y) ** 2;
          if (along > 0 && along < 1) assert.ok(distance > boxes[i].width / 2, `${count} nodes at ${width}px: ${from}-${to} crosses ${i}`);
        });
      }
    }
  }
});

for (const [slug, scenes] of Object.entries(all)) {
  test(`${slug}: every step fits on every screen`, () => {
    trackBlocks(scenes).forEach((rows, step) => {
      const ids = rows.flat().map(({ id }) => id);
      assert.equal(new Set(ids).size, ids.length, `step ${step} draws a block twice`);
    });

    for (const width of phoneToDesktop) {
      const layout = createLayout(scenes, width);
      scenes.forEach((_, step) => {
        const { rows, bubble } = layout.at(step);
        const place = `step ${step} at ${width}px`;
        assert.ok(bubble.x >= 0 && bubble.x + bubble.width <= width + 0.5, `${place}: bubble`);
        const drawn = rows.flatMap(({ boxes }) => boxes);
        for (const box of drawn) {
          assert.ok(Object.values(box).every(Number.isFinite), `${place}: not a number`);
          assert.ok(box.width >= 14, `${place}: block of ${box.width}px`);
          assert.ok(box.x >= -0.5 && box.x + box.width <= width + 0.5, `${place}: block outside`);
          assert.ok(box.y >= bubble.y + bubble.height, `${place}: block under the bubble`);
          assert.ok(box.y + box.height <= layout.height, `${place}: block below the stage`);
        }
        drawn.forEach((a, i) =>
          drawn.slice(i + 1).forEach((b) => {
            const apart =
              a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5;
            assert.ok(apart, `${place}: blocks overlap`);
          }),
        );
        for (const { pointers } of rows) {
          for (const { y } of pointers) assert.ok(y <= layout.height, `${place}: pointer below the stage`);
        }
      });
    }
  });
}
