import type { Note } from "../../lib/dsa-content.ts";
import { ask, collectQuestions } from "../../lib/questions.ts";
import { createStory } from "../../lib/story.ts";
import { applyAction, createState, type State, type StructureContent, type StructureName } from "./structures.ts";

// Each time a number is read or taken: which one is it?
export const askWhichOne = (steps: State[]) =>
  collectQuestions(
    steps.map(({ touched, touchedLabel }, i) => {
      if (!touched || touchedLabel === "added") return {};
      const values = steps[i - 1].items.map(({ value }) => value);
      const text = touchedLabel === "removed" ? "We take one number out. Which one leaves?" : "We peek. Which number do we see?";
      return { ask: ask(text, [values[0], values[values.length >> 1], values[values.length - 1]], touched.value) };
    }),
  );

export function createStructureStory(name: StructureName, { code, example, intro, ending }: StructureContent) {
  const empty: State = { ...createState(name, code), items: [], line: 0 };
  const running: State[] = [];
  let state = empty;
  for (const action of example.actions) {
    state = applyAction(name, state, typeof action === "number" ? { type: "add", value: action } : { type: action }, code);
    running.push(state);
  }
  const note = (step: State) => ([result, reason]: Note): State => ({ ...step, touched: null, line: 0, result, reason });

  return createStory(intro.map(note(empty)), running, ending.map(note(state)));
}
