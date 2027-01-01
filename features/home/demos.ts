import { createBinarySearchSteps } from "../searching/binary-search.ts";
import { loadSearchContent } from "../searching/content.ts";
import { toScenes as toSearchScenes } from "../searching/scenes.ts";
import { sortAlgorithms } from "../sorting/algorithms.ts";
import { loadSortContent } from "../sorting/content.ts";
import { toScenes as toSortScenes } from "../sorting/scenes.ts";
import type { Scene } from "../stage/scene.ts";
import { findTraceLesson } from "../trace/find-lesson.ts";
import { exampleOf, trace } from "../trace/lesson.ts";
import { toScenes as toTraceScenes } from "../trace/scenes.ts";

export type HomeDemo = { name: string; scenes: Scene[] };

// Server only. The browser gets finished scenes, not the algorithms.
export function createDemos(): HomeDemo[] {
  const search = loadSearchContent();
  const { values } = search.example;
  const brackets = findTraceLesson("valid-parentheses");
  const sortSteps = sortAlgorithms["bubble-sort"].createSteps([4, 7, 2, 9, 5], loadSortContent("bubble-sort").code);
  return [
    { name: "Bubble sort", scenes: toSortScenes(sortSteps) },
    { name: "Binary search", scenes: toSearchScenes(values, 23, createBinarySearchSteps(values, 23, search.code)) },
    { name: "Matching brackets", scenes: toTraceScenes(trace(brackets, exampleOf(brackets)).steps) },
  ];
}
