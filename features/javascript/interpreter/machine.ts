import type { AnyNode } from "acorn";
import type { Drawing, Item, JsStep, TimeLine } from "../step.ts";
import { drawMemory } from "./memory.ts";
import { Names, ObjectValue, Thrown, type FunctionValue, type Value } from "./values.ts";

// A function that runs now, or the program itself. It is on the call stack.
export type Call = {
  item: Item;
  names?: Names;
  run?: FunctionValue;
  isBoxed?: boolean; // it has something of its own to show
  reason?: string; // for a callback that only logs, which has no step of its own
  returned?: { value: Value };
};

export type Job = { item?: Item; name: string; line: number; holds?: FunctionValue; run: () => void };
export type Timer = Job & { item: Item; key: number; from: number; time: number; badge: string; isEvent: boolean };

// What a step is about. Each drawing shows only some of them.
export type Kind = "name" | "call" | "return" | "print" | "timer" | "promise" | "error" | "event" | "page";

const kinds: Record<Drawing, Kind[]> = {
  engine: ["call", "return", "print", "timer", "promise", "error"],
  memory: ["name", "call", "return", "print", "timer", "error"],
  time: ["event", "timer", "print", "error"],
  page: ["page", "print", "error"],
};

// Everything a running program has, and the steps recorded so far.
export class Machine {
  readonly program = new Names("program", "program");
  readonly main: Call = { item: { id: "main", label: "program" }, names: this.program };
  readonly globals = new Map<string, Value>();
  readonly prints: JsStep["prints"] = [];
  readonly steps: JsStep[] = [];
  readonly withThis = new Set<Names>();
  readonly extra: Value[] = []; // in use, without a name yet
  readonly events: TimeLine["events"] = [];
  readonly bars: TimeLine["timers"] = [];
  readonly source: string;
  readonly drawing: Drawing;
  readonly showsAll: boolean;
  calls: Call[] = [this.main];
  timers: Timer[] = [];
  tasks: Job[] = [];
  promises: Job[] = [];
  paused: (Item & { badge: string })[] = [];
  page?: () => JsStep["page"];
  now = 0;
  executors = 0; // functions of `new Promise` that run now
  quiet = 0; // above 0, only prints are recorded
  lineNow = 0; // the statement that runs
  private ids = 0;

  constructor(source: string, drawing: Drawing, showsAll: boolean) {
    this.source = source;
    this.drawing = drawing;
    this.showsAll = showsAll;
  }

  newId = (kind: string) => `${kind}${++this.ids}`;
  textOf = (node: AnyNode) => this.source.slice(node.start, node.end);
  lineOf = (node: AnyNode) => node.loc!.start.line;
  get top() {
    return this.calls.at(-1)!;
  }
  get here() {
    return this.calls.findLast(({ names }) => names)!.names!;
  }

  // Stops the build, because the lesson uses something that is not here yet.
  refuse(node: AnyNode): never {
    throw new Error(`Line ${this.lineOf(node)}: the lessons cannot run "${this.textOf(node)}" yet.`);
  }

  // Stops the program, as the real language does.
  throwError(name: string, message: string): never {
    const error = new ObjectValue(this.newId("object"), "error");
    error.values.set("name", name).set("message", message);
    throw new Thrown(error);
  }

  record(kind: Kind, line: number, result: string, reason: string, more: Partial<Pick<JsStep, "active" | "touched">> = {}) {
    if (!kinds[this.drawing].includes(kind) || (this.quiet > 0 && kind !== "print")) return;
    this.steps.push({ line, result, reason, prints: [...this.prints], ...more, ...this.picture() });
  }

  private picture(): Partial<JsStep> {
    if (this.drawing === "page") return { page: this.page?.() };
    if (this.drawing === "time") return { time: { now: this.now, events: [...this.events], timers: this.bars.map((bar) => ({ ...bar })) } };
    if (this.drawing === "memory") {
      const waiting = [...this.timers, ...this.tasks, ...this.promises].flatMap(({ holds }) => holds ?? []);
      return {
        boxes: drawMemory({
          program: this.program,
          calls: this.calls.filter((call) => call !== this.main || call.names !== this.program),
          extra: [...this.extra, ...waiting],
          showsThis: (names) => this.withThis.has(names),
          showsAll: this.showsAll,
        }),
      };
    }
    const shown = (jobs: Job[]) => jobs.flatMap(({ item }) => item ?? []);
    return {
      engine: {
        stack: this.calls.map(({ item }) => item),
        waiting: [...this.timers.map(({ item, badge }) => ({ ...item, badge })), ...this.paused],
        promises: shown(this.promises),
        tasks: shown(this.tasks),
      },
    };
  }

  // Leaves every call above this one, because an error or a pause ended them.
  returnTo(call: Call) {
    this.calls.length = this.calls.indexOf(call) + 1;
  }
}

// For the start of a sentence. Names from the program stay as they are.
export const capital = (text: string) => (text.startsWith("the ") ? `The ${text.slice(4)}` : text);
export const inWords = (ms: number) => (ms === 1000 ? "1 second" : ms > 1000 ? `${ms / 1000} seconds` : `${ms} ms`);
export const short = (ms: number) => (ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`);
