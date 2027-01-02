import { fail, list, named, number, object, oneOf, text, tuple, type Check } from "../../lib/check.ts";
import type { Question } from "../../lib/questions.ts";
import { flowChange, flowParts } from "../system/check-lesson.ts";
import { readItem, type PanelConfig, type PanelKind, type TreeNode } from "./panels.ts";
import type { Change, TourLesson } from "./tour.ts";

// A lesson as it is written in its file.

const names = list(text);
const notes = list(tuple([text, text]), 1);
const flag: Check = (value, place) => {
  if (value !== true) fail(place, "must be true, or not there");
};
const node = object({}, { in: text, label: text, tag: text, has: names });
const screenLine: Check = (value, place) => (typeof value === "string" ? undefined : list(text, 2)(value, place));
const screen = list(screenLine);
const shared = { title: text, beside: flag };

const configs: Record<PanelKind, Check> = {
  tree: object({ kind: text, nodes: named(node) }, shared),
  screen: object({ kind: text }, { ...shared, url: text, start: screen, sketch: flag }),
  lists: object({ kind: text, lists: named(text) }, { ...shared, rows: list(names), start: named(names), later: names }),
  time: object({ kind: text, lanes: list(text, 1), end: number }, { ...shared, unit: text }),
  files: object({ kind: text, files: names }, { ...shared, labels: named(text) }),
  table: object({ kind: text, columns: list(text, 1) }, { ...shared, start: list(names) }),
  flow: object({ kind: text, ...flowParts }, { ...shared, ring: flag, start: flowChange.state }),
};

const changes: Record<PanelKind, Check> = {
  tree: object({}, { add: named(node), remove: names, set: named(names), on: names, done: names, bad: names, skip: names, send: list(tuple([text, text, text]), 1), notes: named(text) }),
  screen: (value, place) => (Array.isArray(value) ? screen(value, place) : object({}, { url: text, lines: screen })(value, place)),
  lists: named(names),
  time: object({}, { now: number, bars: list(tuple([text, number, number, text, oneOf("bad", "faded", "done")], 3)), marks: list(tuple([number, text])) }),
  files: object({}, { add: names, remove: names, on: names, bad: names, labels: named(text) }),
  table: object({}, { columns: names, rows: list(names), none: flag, on: list(number), done: list(number), off: list(number) }),
  flow: object({}, flowChange),
};

const question: Check = (value, place) => {
  object({ text, options: list(text, 2), answer: text })(value, place);
  const { options, answer } = value as Question;
  if (!options.includes(answer)) fail(place, "must have its answer among the options");
};
const line: Check = (value, place) => (Array.isArray(value) ? tuple([number, number])(value, place) : number(value, place));
const print: Check = (value, place) => (Array.isArray(value) ? names(value, place) : text(value, place));
const own = { file: text, line, print, error: text, hover: named(text), query: number, click: text, type: tuple([text, text]), wait: number, link: tuple([text, text, text]), ask: question };

export function checkTour(value: unknown, file: string): asserts value is TourLesson {
  const anything: Check = () => {};
  object(
    { files: list(text, 1), panels: named(anything), ideas: list(text, 3), uses: notes, interview: list(tuple([text, text]), 2), intro: list(anything, 1), running: list(anything, 1), ending: list(anything, 1) },
    { run: oneOf("node", "react", "typescript", "sql"), args: names },
  )(value, file);
  const lesson = value as TourLesson;
  for (const [name, config] of Object.entries(lesson.panels)) {
    const place = `${file}.panels.${name}`;
    if (!Object.hasOwn(configs, config?.kind)) fail(place, `needs a kind: ${Object.keys(configs).join(", ")}`);
    if (Object.hasOwn(own, name)) fail(place, "has a name that means something else in a step");
    configs[config.kind](config, place);
  }
  const perStep = object({}, { ...own, ...Object.fromEntries(Object.entries(lesson.panels).map(([name, { kind }]) => [name, changes[kind]])) });
  for (const part of ["intro", "running", "ending"] as const) {
    lesson[part].forEach((frame, i) => tuple([text, text, perStep], 2)(frame, `${file}.${part}[${i}]`));
  }
  checkNames(lesson, file);
}

// Names that a step uses have to be there at that moment. A wrong one would just not be drawn.
function checkNames({ files, panels, intro, running, ending }: TourLesson, file: string) {
  const nodes: Record<string, Record<string, TreeNode>> = {};
  const parts = Object.entries(panels);
  for (const [name, config] of parts) if (config.kind === "tree") nodes[name] = { ...config.nodes };
  const known = (place: string, all: string[], used: string[] = []) => {
    for (const name of used) if (!all.includes(name)) fail(place, `uses "${name}", which is not there`);
  };
  for (const [part, frames] of Object.entries({ intro, running, ending })) {
    frames.forEach(([, , change = {} as Change], i) => {
      const place = `${file}.${part}[${i}]`;
      if (change.file) known(place, files, [change.file]);
      if (change.link) known(place, Object.keys(panels), change.link.slice(0, 2));
      for (const [name, config] of parts) {
        const value = change[name];
        if (value) checkPanel(config, value, nodes, name, `${place}.${name}`, known);
      }
    });
  }
}

type Known = (place: string, all: string[], used?: string[]) => void;

function checkPanel(config: PanelConfig, value: unknown, trees: Record<string, Record<string, TreeNode>>, name: string, place: string, known: Known) {
  if (config.kind === "tree") {
    const { add = {}, remove = [], set = {}, on, done, bad, skip, send = [], notes = {} } = value as Record<string, never>;
    known(place, Object.keys(trees[name]), remove);
    for (const gone of remove as string[]) delete trees[name][gone];
    for (const [child, { in: parent }] of Object.entries(trees[name])) if (parent && !trees[name][parent]) delete trees[name][child];
    Object.assign(trees[name], add);
    const all = Object.keys(trees[name]);
    for (const names of [on, done, bad, skip, Object.keys(set), Object.keys(notes)]) known(place, all, names);
    for (const [from, to] of send as string[][]) {
      known(place, all, [from, to]);
      if (trees[name][to].in !== from && trees[name][from].in !== to) fail(place, `sends from ${from} to ${to}, but neither is directly inside the other`);
    }
  }
  if (config.kind === "lists") {
    known(place, [...Object.keys(config.lists), "on"], Object.keys(value as object));
    const { on, ...lists } = value as Record<string, string[]>;
    known(place, Object.keys(config.lists), on);
    known(place, Object.keys(config.lists), config.later);
    for (const [list, items] of Object.entries(lists)) {
      const ids = items.map((item) => readItem(item).id);
      if (new Set(ids).size !== ids.length) fail(`${place}.${list}`, 'has the same item twice. Write them as "1|text" and "2|text"');
    }
  }
  if (config.kind === "time") {
    for (const [lane, from, to] of (value as { bars?: [string, number, number][] }).bars ?? []) {
      known(place, config.lanes, [lane]);
      if (from >= to || to > config.end) fail(place, `has a bar from ${from} to ${to}, which does not fit`);
    }
  }
}
