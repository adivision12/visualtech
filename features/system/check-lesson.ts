import { fail, list, named, number, object, oneOf, text, tuple, type Check } from "../../lib/check.ts";
import type { Question } from "../../lib/questions.ts";
import type { SystemLesson } from "./system.ts";

// A lesson as it is written in its file.

const link = tuple([text, text]);

const entry: Check = (value, place) => (typeof value === "string" ? undefined : object({ old: text })(value, place));

const displays: Record<string, Check> = {
  load: number,
  queue: list(text), // ranges are already written out
  rows: list(entry),
  table: list(number),
  tokens: number,
  count: number,
  switch: oneOf("closed", "half", "open"),
};

const partState: Check = (value, place) => {
  object({}, displays)(value, place);
  if (Object.keys(value as object).length !== 1) fail(place, "must show exactly one thing");
};

const names = list(text);

const question: Check = (value, place) => {
  object({ text, options: list(text, 2), answer: text })(value, place);
  const { options, answer } = value as Question;
  if (!options.includes(answer)) fail(place, "must have its answer among the options");
};

// Also for the same diagram inside a code tour.
export const flowChange = {
  send: list(tuple([text, text, text, oneOf("bad", "lost")], 2)),
  state: named(partState),
  on: names,
  off: names,
  down: names,
  hot: names,
  big: names,
  cut: link,
  open: list(link),
  notes: named(text),
  add: names,
  unlink: list(link),
} satisfies Record<Exclude<keyof NonNullable<SystemLesson["running"][number][2]>, "ask">, Check>;
const change = object({}, { ...flowChange, ask: question });
export const flowParts = {
  parts: named(object({ label: text, at: tuple([number, number]) })),
  links: list(link),
};

const frames = list(tuple([text, text, change], 2), 1);

const lesson = object(
  {
    ...flowParts,
    ideas: list(text, 1),
    tradeoffs: list(tuple([text, text]), 1),
    intro: frames,
    running: frames,
    ending: frames,
  },
  { ring: oneOf(true), start: named(partState) },
);

export function checkLesson(value: unknown, file: string) {
  lesson(value, file);
}
