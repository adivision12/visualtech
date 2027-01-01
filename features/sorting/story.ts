import type { Note } from "../../lib/dsa-content.ts";
import { createStory } from "../../lib/story.ts";
import { sortAlgorithms, type SortSlug } from "./algorithms.ts";
import type { SortAlgorithm, SortContent, SortMarks, SortStep } from "./step.ts";

const atRest = {
  active: [],
  pointers: {},
  variables: {},
  compare: null,
  range: null,
  raised: null,
  line: 0,
};

export function createSortStory(slug: SortSlug, { code, example, intro, ending }: SortContent) {
  const { createSteps }: SortAlgorithm = sortAlgorithms[slug];
  const running = createSteps(example.values, code);
  // Notes keep the buckets and extra array on screen, so nothing jumps.
  const first = { ...running[0], ...atRest, sorted: [] };
  const last = { ...running.at(-1)!, ...atRest };
  const note = (step: SortStep) => ([result, reason, marks]: Note<SortMarks>): SortStep => ({ ...step, ...marks, result, reason });

  return createStory(intro.map(note(first)), running, ending.map(note(last)));
}
