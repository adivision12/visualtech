import type { Note } from "../../lib/dsa-content.ts";
import { ask } from "../../lib/questions.ts";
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
  const [position, added] = example.insert;
  const before = readList(start);
  const [left, right] = [before[position - 1]?.value, before[position]?.value];
  if (left !== undefined && right !== undefined) {
    insert.at(-3)!.ask = ask(`${added} goes between ${left} and ${right}. Which arrow do we set first?`, [`${left} to ${added}`, `${added} to ${right}`], `${added} to ${right}`);
  }
  const list = readList(insert.at(-1)!).map(({ value }) => value);
  const at = example.delete;
  if (at > 0 && at < list.length - 2) {
    remove.at(-2)!.ask = ask(`We take out ${list[at]}. Where should ${list[at - 1]} point now?`, [`To ${list[at + 2]}`, `To ${list[at + 1]}`], `To ${list[at + 1]}`);
  }

  const note = (step: ListStep) => ([result, reason]: Note): ListStep => ({ ...step, line: 0, variables: {}, result, reason });

  return createStory(intro.map(note(start)), [...insert, ...remove], ending.map(note(remove.at(-1)!)));
}
