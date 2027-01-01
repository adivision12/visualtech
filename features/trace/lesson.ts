import { findLine } from "../../lib/find-line.ts";
import type { DsaContent, Note } from "../../lib/dsa-content.ts";
import type { Question } from "../../lib/questions.ts";
import { createStory } from "../../lib/story.ts";
import type { Row } from "../stage/scene.ts";

export type Variables = Record<string, number | string | null>;

export type TraceStep = {
  rows: Row[];
  variables: Variables;
  line: number; // 1-based, 0 for none
  result: string;
  reason: string;
  ask?: Question; // asked before this step, which shows the answer
};

// `line` is any text found on exactly one line of the lesson's code.
export type RecordStep = (
  line: string,
  result: string,
  reason: string,
  rows: Row[],
  variables?: Variables,
  ask?: Question,
) => void;

// A tree level by level. The children of place i are at 2i + 1 and 2i + 2.
export type TreeValues = (number | null)[];

type Values = {
  numbers: number[];
  number: number;
  text: string;
  words: string[];
  pairs: number[][];
  tree: TreeValues;
  edges: number[][]; // between nodes 0 to 7, as [from, to] or [from, to, weight]
};
export type Kind = keyof Values;

type Options = {
  min?: number; // smallest number allowed
  max?: number; // most items or characters, or the biggest number
  sorted?: boolean;
  allowed?: string; // the only characters a text may use
  weighted?: boolean; // for edges: each one has a length
};

// What a learner may type into one field of "Try it yourself".
export type Rules<K extends Kind = Kind> = Options & { kind: K; label: string; max: number };
// The same with its example, which comes from the lesson's file.
export type AnyField = { [K in Kind]: Rules<K> & { value: Values[K] } }[Kind];

const field =
  <K extends Kind>(kind: K, max: number) =>
  (label: string, options: Options = {}): Rules<K> => ({ kind, label, max, ...options });

export const numbers = field("numbers", 8);
export const number = field("number", 999);
export const text = field("text", 10);
export const words = field("words", 6);
export const pairs = field("pairs", 6);
export const tree = field("tree", 15);
export const edges = field("edges", 12);

type Fields = Record<string, Rules>;
type InputOf<F extends Fields> = { [Name in keyof F]: Values[F[Name]["kind"]] };

// The part of a lesson that is a program. Its texts, example and code are files in `content`.
type Definition<F extends Fields> = {
  input: F;
  // Explains why these inputs cannot be used together, if they cannot.
  check?: (input: InputOf<F>) => string | undefined;
  tree?: number; // the row whose choices are also drawn as a tree
  // Records the steps and returns the same answer as the code on screen.
  run: (input: InputOf<F>, step: RecordStep) => unknown;
  // For code that takes or returns something other than plain input values.
  harness?: Harness<InputOf<F>>;
};

// How a test calls the code on screen.
type Harness<I> = {
  call?: string; // JavaScript for a function, when the code is a class
  args?: (input: I) => unknown[];
  result?: (output: unknown) => unknown;
};

export type Input = Record<string, AnyField["value"]>;

export type TraceDefinition = Omit<Definition<Fields>, "check" | "run" | "harness"> & {
  check?: (input: Input) => string | undefined;
  run: (input: Input, step: RecordStep) => unknown;
  harness?: Harness<Input>;
};

export type TraceContent = DsaContent<Input>;

export type TraceLesson = Omit<TraceDefinition, "input"> &
  Pick<TraceContent, "code" | "intro" | "ending" | "outputNote"> & { input: Record<string, AnyField> };

export const lesson = <F extends Fields>(definition: Definition<F>) => definition as unknown as TraceDefinition;

// Puts the two parts of a lesson together.
export function createLesson(definition: TraceDefinition, { code, intro, ending, outputNote, example }: TraceContent): TraceLesson {
  const fields = Object.entries(definition.input).map(([name, rules]) => [name, { ...rules, value: example[name] }]);
  return { ...definition, code, intro, ending, outputNote, input: Object.fromEntries(fields) };
}

export function exampleOf({ input }: TraceLesson): Input {
  return Object.fromEntries(
    Object.entries(input).map(([name, field]) => [name, structuredClone(field.value)]),
  );
}

export function trace({ code, run }: TraceLesson, input: Input) {
  const steps: TraceStep[] = [];
  const answer = run(structuredClone(input), (line, result, reason, rows, variables = {}, ask) => {
    // Copied, because algorithms keep changing the arrays they pass in.
    steps.push({
      line: findLine(code, line),
      result,
      reason,
      rows: structuredClone(rows),
      variables: { ...variables },
      ask,
    });
  });
  return { steps, answer };
}

// Before the start nothing is marked, and what the algorithm fills is still empty.
const atRest = (rows: Row[], tree?: number) =>
  rows.map((row, i): Row => {
    const isFilledLater = i > 0 && (row.look === "chips" || row.look === "stack" || row.small || i === tree);
    return {
      ...row,
      // What the first step writes into a table is not there yet.
      cells: isFilledLater ? [] : row.from ? row.cells.map((cell, at) => (row.active?.includes(at) ? "" : cell)) : row.cells,
      active: [],
      done: [],
      range: undefined,
      pointers: {},
      area: undefined,
      out: undefined,
      from: row.from && [],
      focus: undefined,
      badges: undefined,
      edges: row.edges?.map((edge) => ({ ...edge, tone: undefined })),
    };
  });

export function createTraceStory(lesson: TraceLesson) {
  const { steps } = trace(lesson, exampleOf(lesson));
  const note = (rows: Row[]) => ([result, reason]: Note): TraceStep => ({
    rows,
    result,
    reason,
    line: 0,
    variables: {},
  });
  return createStory(
    lesson.intro.map(note(atRest(steps[0].rows, lesson.tree))),
    steps,
    lesson.ending.map(note(steps.at(-1)!.rows)),
  );
}
