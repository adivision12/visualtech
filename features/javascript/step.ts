import type { Question } from "../../lib/questions.ts";

// A call, or a function that waits for its turn. It keeps its id while it moves.
export type Item = { id: string; label: string };

export type Engine = {
  stack: Item[]; // the last one is on top
  waiting: (Item & { badge: string })[]; // timers, and functions that are paused
  promises: Item[]; // the first one is next
  tasks: Item[];
};

// A value is written in its row, or it is an arrow to another box.
export type Shown = { text: string } | { to: string };

// The names of one call or of the whole program, an object, or a function.
export type MemoryBox = {
  id: string;
  kind: "names" | "object" | "function";
  title: string;
  rows: [name: string, value: Shown][];
  cells?: string[]; // a short array, drawn as a row of blocks
  home?: string; // for a function: the names it remembers
  look?: "active" | "kept"; // in use now, or only kept because a function needs it
};

// What happened over time. All times are in milliseconds.
export type TimeLine = {
  now: number;
  events: { id: string; at: number; label: string }[]; // things the user does, such as typing
  timers: { id: string; label: string; from: number; to: number; end: "running" | "done" | "failed" | "stopped" }[];
};

export type PageBox = {
  id: string;
  name?: string; // what the program calls it
  tag: string;
  text?: string;
  listeners: number;
  look?: "active" | "passed";
  children: PageBox[];
};

export type Picture = { engine: Engine } | { boxes: MemoryBox[] } | { time: TimeLine } | { page: PageBox };
export type Drawing = "engine" | "memory" | "time" | "page";

export type JsStep = {
  line: number; // 1-based, 0 for none
  result: string;
  reason: string;
  ask?: Question; // asked before this step, which shows the answer
  prints: { id: string; text: string; from?: string; at?: number; isError?: boolean }[]; // the console so far
  active?: string; // the item this step is about
  touched?: [box: string, name: string]; // the name or the block that is used
} & { [K in "engine" | "boxes" | "time" | "page"]?: Extract<Picture, Record<K, unknown>>[K] };
