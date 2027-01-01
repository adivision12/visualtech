import type { Note } from "../../lib/dsa-content.ts";
import { createStory } from "../../lib/story.ts";
import {
  createStartStep,
  deleteSteps,
  insertSteps,
  readList,
  readMethods,
  type LinkedListContent,
  type ListStep,
} from "./linked-list.ts";

export function createLinkedListStory({ code, example, intro, ending }: LinkedListContent) {
  const methods = readMethods(code);
  const start = createStartStep(example.values, methods);
  const insert = insertSteps(readList(start), ...example.insert, methods);
  const remove = deleteSteps(readList(insert.at(-1)!), example.delete, methods);
  const note = (step: ListStep) => ([result, reason]: Note): ListStep => ({ ...step, line: 0, variables: {}, result, reason });

  return createStory(intro.map(note(start)), [...insert, ...remove], ending.map(note(remove.at(-1)!)));
}
