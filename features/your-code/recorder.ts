import { CodeError, instrument, type Instrumented, type Site } from "./instrument.ts";

// Runs a learner's code and writes down what happened, step by step.

export type Single = number | string | boolean | null | undefined;
export type ArrayState = { id: number; names: string[]; cells: unknown[] };

export type RecordedStep = {
  kind: Site["kind"] | "error" | "stopped";
  line: number;
  depth: number; // 1 in the learner's function, more inside functions it calls
  name?: string;
  filled?: string; // the expression with its values, such as "12 > 5"
  written?: string; // the expression as it stands in the code
  value?: unknown; // what the expression gave
  message?: string;
  singles: Record<string, Single>;
  others: Record<string, string>; // objects, as short text
  arrays: ArrayState[];
  reads: { array: number; index: number }[];
  writes: { array: number; index: number }[];
  walks: { name: string; array: number; index: number }[]; // where each `for...of` is
};

export type Recording = {
  steps: RecordedStep[];
  answer: unknown;
  outcome: "finished" | "error" | "stopped";
  pointers: Instrumented["pointers"];
  constants: string[];
  lastLine: number;
};

const MOST_EVENTS = 10_000; // then the code is taken to be endless
const MOST_STEPS = 300; // as many as anyone would watch

class Stopped extends Error {}

const isSingle = (value: unknown): value is Single => value == null || ["number", "string", "boolean"].includes(typeof value);

const copyOf = (value: unknown): unknown => {
  try {
    return structuredClone(value);
  } catch {
    return String(value);
  }
};

// A value as short text. Long and deep ones are cut.
export function show(value: unknown, depth = 0): string {
  if (depth > 3) return "…";
  const inside = (entry: unknown) => show(entry, depth + 1);
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${Array.from(value, inside).join(", ")}]`;
  if (value instanceof Map) return `{${[...value].map(([key, entry]) => `${inside(key)} → ${inside(entry)}`).join(", ")}}`;
  if (value instanceof Set) return `{${[...value].map(inside).join(", ")}}`;
  if (typeof value === "function") return "a function";
  if (value && typeof value === "object") return `{${Object.entries(value).map(([key, entry]) => `${key}: ${inside(entry)}`).join(", ")}}`;
  return String(value);
}

type Scope = Record<string, () => unknown>;
type Pending = { site: Site; scope: Scope | null; seen: Map<number, unknown>; value?: unknown } & Pick<RecordedStep, "reads" | "writes" | "walks">;
type Frame = { pending?: Pending; last: Pick<RecordedStep, "singles" | "others" | "arrays"> };

export function record(source: string, args: unknown[], wantedName?: string): Recording {
  const { code, name, sites, pointers, constants } = instrument(source, wantedName);
  const steps: RecordedStep[] = [];
  const frames: Frame[] = [];
  const ids = new WeakMap<object, number>();
  const walks = new Map<number, { list: unknown[]; index: number }>();
  let arrayCount = 0;
  let events = 0;
  let failure: RecordedStep | undefined;

  const idOf = (array: object) => {
    if (!ids.has(array)) ids.set(array, arrayCount++);
    return ids.get(array)!;
  };

  function look(scope: Scope): Frame["last"] {
    const singles: RecordedStep["singles"] = {};
    const others: RecordedStep["others"] = {};
    const arrays = new Map<number, ArrayState>();
    for (const [variable, read] of Object.entries(scope)) {
      let value;
      try {
        value = read();
      } catch {
        continue; // not created yet
      }
      if (isSingle(value)) singles[variable] = value;
      else if (Array.isArray(value)) {
        const id = idOf(value);
        const known = arrays.get(id);
        if (known) known.names.push(variable);
        else arrays.set(id, { id, names: [variable], cells: Array.from(value, copyOf) });
      } else if (typeof value !== "function") others[variable] = show(value);
    }
    return { singles, others, arrays: [...arrays.values()] };
  }

  // The expression with every value it used put in.
  function fill({ site, seen }: Pending, before: Frame["last"]) {
    if (site.text === undefined) return undefined;
    let text = "";
    let at = 0;
    for (const { id, start, end } of site.leaves.toSorted((a, b) => a.start - b.start)) {
      const value = seen.has(id) ? seen.get(id) : undefined;
      const isKnown = seen.has(id) && isSingle(value);
      text += site.text.slice(at, start) + (isKnown ? show(value) : site.text.slice(start, end));
      at = end;
    }
    text += site.text.slice(at);
    // In `sum += 3`, the old value of `sum` was not read on its own.
    const grown = /^([\w$]+) ([-+*/%]|\*\*)= ([^]*)$/.exec(text);
    if (grown && isSingle(before.singles[grown[1]])) text = `${show(before.singles[grown[1]])} ${grown[2]} ${grown[3]}`;
    return text.replace(/\s+/g, " ");
  }

  function add(step: RecordedStep) {
    if (steps.length < MOST_STEPS) steps.push(step);
  }

  const places = () =>
    [...walks].flatMap(([site, { list, index }]) => {
      const variable = sites[site].name;
      return variable && index >= 0 ? [{ name: variable, array: idOf(list), index }] : [];
    });

  // Writes down the statement that has just finished.
  function close(frame: Frame, scope?: Scope) {
    const { pending } = frame;
    if (!pending) return;
    frame.pending = undefined;
    const filled = fill(pending, frame.last);
    frame.last = look(pending.scope ?? scope ?? {});
    const { kind, line, name: variable } = pending.site;
    const { reads, writes, walks } = pending;
    add({ kind, line, name: variable, depth: frames.length, written: pending.site.text, filled, value: copyOf(pending.value), reads, writes, walks, ...frame.last });
  }

  function count() {
    if (++events > MOST_EVENTS) throw new Stopped();
  }

  const current = () => frames.at(-1)!;
  const note = (list: "reads" | "writes", array: unknown, index: unknown) => {
    const at = Number(index);
    if (Array.isArray(array) && Number.isInteger(at)) current()?.pending?.[list].push({ array: idOf(array), index: at });
  };

  const $vt = {
    step(site: number, scope: Scope | null) {
      count();
      failure = undefined;
      const frame = current();
      if (!frame) return;
      close(frame, scope ?? undefined);
      frame.pending = { site: sites[site], scope, seen: new Map(), reads: [], writes: [], walks: places() };
    },
    value(leaf: number, value: unknown) {
      current()?.pending?.seen.set(leaf, value);
      return value;
    },
    read(leaf: number, array: never, index: never) {
      note("reads", array, index);
      const value = array[index];
      current()?.pending?.seen.set(leaf, value);
      return value;
    },
    write(array: unknown, index: unknown) {
      note("writes", array, index);
      return index;
    },
    test(_: number, value: unknown) {
      const frame = current();
      if (frame?.pending) frame.pending.value = Boolean(value);
      close(frame);
      return value;
    },
    *each(site: number, list: Iterable<unknown>) {
      const isArray = Array.isArray(list);
      let index = 0;
      try {
        for (const entry of list) {
          if (isArray) walks.set(site, { list, index: index++ });
          yield entry;
        }
      } finally {
        walks.delete(site);
      }
    },
    enter(site: number, scope: Scope, params: string[]) {
      count();
      const last = look(scope);
      frames.push({ last });
      const given = params.map((param) => last.singles[param]);
      add({ kind: "enter", line: sites[site].line, name: sites[site].name, depth: frames.length, value: given, reads: [], writes: [], walks: places(), ...last });
    },
    leave(_: number, value: unknown) {
      const frame = current();
      if (frame.pending) frame.pending.value = value;
      close(frame);
      return value;
    },
    fail(error: unknown) {
      const frame = current();
      if (failure || error instanceof Stopped) return;
      const { pending } = frame;
      const message = error instanceof Error ? error.message : show(error);
      failure = { kind: "error", line: pending?.site.line ?? 1, depth: frames.length, message, reads: pending?.reads ?? [], writes: [], walks: places(), ...(pending?.scope ? look(pending.scope) : frame.last) };
      frame.pending = undefined;
    },
    exit() {
      close(current());
      frames.pop();
    },
  };

  const copies = structuredClone(args);
  let answer: unknown;
  let outcome: Recording["outcome"] = "finished";
  try {
    const run = new Function("$vt", `"use strict";\n${code}\nreturn ${name};`)($vt) as (...values: unknown[]) => unknown;
    answer = copyOf(run(...copies));
  } catch (error) {
    outcome = error instanceof Stopped ? "stopped" : "error";
    const last = steps.at(-1);
    if (outcome === "stopped") {
      if (last) steps.push({ ...last, kind: "stopped", message: `${MOST_EVENTS}`, reads: [], writes: [], filled: undefined });
    } else {
      if (!failure) throw new CodeError((error as Error).message, 1); // before the function even started
      steps.push(failure);
    }
  }
  return { steps, answer, outcome, pointers, constants, lastLine: source.trimEnd().split("\n").length };
}
