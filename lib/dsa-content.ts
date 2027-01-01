import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { list, object, parseJson, text, tuple, type Check } from "./check.ts";

// What a DSA lesson says and shows. `content/dsa/README.md` explains every name.
export type DsaContent<Example = Record<string, unknown>, Marks = never> = {
  description?: string;
  how: string[];
  costs: [label: string, value: string, meaning: string][];
  example: Example;
  tryExample?: Example;
  intro: Note<Marks>[];
  ending: Note<Marks>[];
  outputNote?: string; // why the answer looks like this, for any input
  code: string[]; // the JavaScript version, line by line
};

// Marks say what is highlighted while the text is shown.
export type Note<Marks = never> = [title: string, text: string, marks?: Marks];

const folder = join(process.cwd(), "content");

export const dsaSlugs = () =>
  readdirSync(join(folder, "dsa")).filter((file) => file.endsWith(".json")).map((file) => file.slice(0, -".json".length));

// Every kind of lesson has its own examples and marks, so it says how to check them.
type Shape = { example: Check; marks?: Check };

// Server only. Read each time, so that while developing a saved file shows after a refresh.
export function loadDsaContent<Example, Marks = never>(slug: string, shape: Shape): DsaContent<Example, Marks> {
  const read = (file: string) => readFileSync(join(folder, file), "utf8");
  const content = parseContent(read(`dsa/${slug}.json`), `${slug}.json`, shape) as Omit<DsaContent<Example, Marks>, "code">;
  return { ...content, code: read(`code/javascript/${slug}.js`).trimEnd().split("\n") };
}

export function parseContent(json: string, file: string, { example, marks }: Shape): unknown {
  const content = parseJson(json, file);
  const notes = list(marks ? tuple([text, text, marks], 2) : tuple([text, text]), 1);
  object(
    { how: list(text, 1), costs: list(tuple([text, text, text]), 1), example, intro: notes, ending: notes },
    { description: text, tryExample: example, outputNote: text },
  )(content, file);
  return content;
}
