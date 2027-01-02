import type { Question } from "../../lib/questions.ts";
import { createStory, type Story } from "../../lib/story.ts";
import { playPanel, readLook, type PanelChange, type PanelConfig, type PanelState } from "./panels.ts";

// A code tour walks through a real program. Its steps are written by hand in `lesson.json`,
// and the tests run the same program to see that the steps tell the truth.

export type Link = [from: string, to: string, text: string];
type Line = number | [first: number, last: number];

// What a step can have besides the changes of its panels, which are under their own names.
export type OwnChange = {
  file?: string; // the file that is shown, until a later step shows another one
  line?: Line;
  print?: string | string[]; // "!text" for an error
  error?: string; // what the TypeScript compiler says about this line. "…" at the end cuts a long message
  hover?: Record<string, string>; // the type that TypeScript knows for a name on this line. Only the tests use it
  query?: number; // the panel "result" shows the answer of this statement, counted from 1. Only the tests use it
  click?: string; // the person clicks on the thing with this text
  type?: [field: string, text: string]; // the person types into the field with this text in it
  wait?: number; // this much time passes, in ms. Only the tests need to know
  link?: Link; // something goes from one panel to another
  ask?: Question;
};
export type Change = OwnChange & { [panel: string]: unknown };
export type Frame = [title: string, text: string, change?: Change];

export type TourLesson = {
  files: string[];
  run?: "node" | "react" | "typescript" | "sql"; // how the tests can run the program
  args?: string[]; // for the command line, in Node.js
  panels: Record<string, PanelConfig>;
  ideas: string[];
  uses: [label: string, text: string][];
  interview: [question: string, answer: string][];
  intro: Frame[];
  running: Frame[];
  ending: Frame[];
};

export type Print = { id: string; text: string; isError?: boolean; file?: number }; // with a file: the compiler says it about that file

export type TourStep = {
  result: string;
  reason: string;
  ask?: Question;
  file: number;
  lines?: [first: number, last: number];
  prints: Print[];
  panels: Record<string, PanelState>;
  click?: string;
  field?: string; // where the person types
  link?: Link;
};

export function createTourStory({ files, panels, intro, running, ending }: Pick<TourLesson, "files" | "panels" | "intro" | "running" | "ending">): Story<TourStep> {
  const frames = [...intro, ...running, ...ending];
  const played = Object.fromEntries(
    Object.entries(panels).map(([name, config]) => [name, playPanel(config, frames.map(([, , change]) => change?.[name] as PanelChange | undefined))]),
  );
  let file = 0;
  let prints: Print[] = [];
  let count = 0;
  const steps = frames.map(([result, reason, change = {}], i): TourStep => {
    if (change.file) {
      file = files.indexOf(change.file);
      // What the compiler said about another file is not true for this one.
      if (prints.some((print) => print.file !== undefined && print.file !== file)) prints = prints.filter((print) => print.file === undefined || print.file === file);
    }
    const added = [change.print ?? []].flat().map((text): Print => {
      const { look, text: plain } = readLook(text);
      return look === "bad" ? { id: `print ${count++}`, text: plain, isError: true } : { id: `print ${count++}`, text };
    });
    if (change.error) added.unshift({ id: `print ${count++}`, text: change.error, isError: true, file });
    if (added.length) prints = [...prints, ...added];
    return {
      result,
      reason,
      ask: change.ask,
      file,
      lines: change.line === undefined ? undefined : typeof change.line === "number" ? [change.line, change.line] : change.line,
      prints,
      panels: Object.fromEntries(Object.entries(played).map(([name, states]) => [name, states[i]])),
      click: change.click,
      field: change.type?.[0],
      link: change.link,
    };
  });
  return createStory(steps.slice(0, intro.length), steps.slice(intro.length, intro.length + running.length), steps.slice(intro.length + running.length));
}
