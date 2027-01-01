import type { Note } from "../../lib/dsa-content.ts";
import { createStory } from "../../lib/story.ts";
import { createBinarySearchSteps } from "./binary-search.ts";
import type { SearchContent, SearchMarks, Step } from "./step.ts";

export function createBinarySearchStory({ code, example: { values, target }, intro, ending }: SearchContent) {
  const note = ([result, reason, marks]: Note<SearchMarks>): Step => ({
    kind: "note",
    low: 0,
    high: values.length - 1,
    mid: null,
    value: null,
    line: 0,
    ...marks,
    result,
    reason,
  });
  return createStory(intro.map(note), createBinarySearchSteps(values, target, code), ending.map(note));
}
