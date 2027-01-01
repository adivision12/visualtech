import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fail, type Check, list, object, oneOf, parseJson, text, tuple } from "../../lib/check.ts";
import type { Output } from "../../lib/output.ts";
import { ask, type Question } from "../../lib/questions.ts";
import { createStory, type Story } from "../../lib/story.ts";
import type { PageElement } from "./interpreter/page.ts";
import { run } from "./run.ts";
import type { Drawing, JsStep } from "./step.ts";

// Every JavaScript lesson is a folder here, named after the last part of its URL.
// `content/javascript/README.md` explains every name.
const folder = join(process.cwd(), "content/javascript");

type Note = [title: string, text: string];
type Comment = [step: string, change: { reason?: string; ask?: Omit<Question, "bubble"> }];
type Version = { file: string; label: string; options: string[]; comments?: Comment[] };

type Content = {
  drawing: Drawing;
  showsAll?: boolean;
  page?: PageElement;
  ideas: string[];
  uses: Note[];
  intro: Note[];
  ending: Note[];
  versions: Version[]; // the first one is the lesson itself
};

export type JsLesson = Pick<Content, "drawing" | "showsAll" | "page" | "ideas" | "uses"> & {
  code: string[];
  output: Output;
  story: Story<JsStep>;
  versions: { label: string; code: string[]; output: Output; steps: JsStep[] }[];
};

const notes = list(tuple([text, text]), 1);
const question = object({ text, options: list(text, 2), answer: text });
const flag: Check = (value, place) => {
  if (value !== true) fail(place, "must be true, or not there");
};
const element: Check = (value, place) => object({ id: text, tag: text }, { text, children: list(element) })(value, place);
const shape = object({
  drawing: oneOf("engine", "memory", "time", "page"),
  ideas: list(text, 1),
  uses: notes,
  intro: notes,
  ending: notes,
  versions: list(
    object({ file: text, label: text, options: list(text, 2) }, { comments: list(tuple([text, object({}, { reason: text, ask: question })])) }),
    2,
  ),
}, { showsAll: flag, page: element });

export const jsSlugs = () => readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
export const isJsLesson = (slug: string) => jsSlugs().includes(slug);
export const readVersion = (slug: string, file: string) => readFileSync(join(folder, slug, file), "utf8").trimEnd();

export const outputOf = (steps: JsStep[]) => steps.at(-1)!.prints.map(({ text }) => text).join(" ");

// Every printed line, with the reason of the step that printed it.
export const explainOutput = (steps: JsStep[]): Output => ({
  lines: steps.at(-1)!.prints.map(({ id, text, isError }) => ({
    text,
    isError,
    note: steps.find(({ prints }) => prints.some((print) => print.id === id))!.reason,
  })),
});

// Puts the lesson's own texts and questions on the steps of a program, from first to last.
function addComments(steps: JsStep[], comments: Comment[], place: string) {
  let from = 0;
  for (const [result, change] of comments) {
    const at = steps.findIndex((step, i) => i >= from && step.result === result);
    if (at < 0) fail(place, `has no step "${result}" after the one before`);
    if (change.ask && !change.ask.options.includes(change.ask.answer)) fail(place, `asks at "${result}" without its answer among the options`);
    Object.assign(steps[at], change);
    from = at + 1;
  }
}

// Server only. Read each time, so that while developing a saved file shows after a refresh.
export function loadJsLesson(slug: string): JsLesson {
  const file = `${slug}/lesson.json`;
  const content = parseJson(readFileSync(join(folder, file), "utf8"), file) as Content;
  shape(content, file);
  const { drawing, showsAll, page, ideas, uses, intro, ending, versions } = content;

  const played = versions.map(({ file, label, options, comments = [] }) => {
    const source = readVersion(slug, file);
    const { start, steps } = run(source, drawing, { showsAll, page });
    addComments(steps, comments, `${slug}/${file}`);
    return { label, options, start, steps, code: source.split("\n"), output: explainOutput(steps) };
  });

  const [{ code, output, start, steps }] = played;
  const say = (step: JsStep) => ([result, reason]: Note): JsStep => ({ ...step, line: 0, result, reason, ask: undefined, active: undefined, touched: undefined });
  return {
    drawing,
    showsAll,
    page,
    ideas,
    uses,
    code,
    output,
    story: createStory(intro.map(say(start)), steps, ending.map(say(steps.at(-1)!))),
    versions: played.map(({ label, options, start, steps, code, output }) => {
      // Here the learner guesses the whole output first, and then watches why.
      const [first, ...rest] = steps.map((step): JsStep => ({ ...step, ask: undefined }));
      const guess = ask("What will this program print, in order?", options, outputOf(steps));
      return {
        label,
        code,
        output,
        steps: [{ ...start, result: "Read the program", reason: "Think about what it prints. Then press Play or Next." }, { ...first, ask: guess }, ...rest],
      };
    }),
  };
}
