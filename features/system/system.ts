import type { Question } from "../../lib/questions.ts";
import { createStory } from "../../lib/story.ts";

// A message on its way. A bad one is an error, and a lost one never arrives.
export type Message = [from: string, to: string, text?: string, fate?: "bad" | "lost"];

export type Entry = string | { old: string }; // old: out of date

// What the small display of a part shows.
export type PartState =
  | { load: number } // from 0 to 1, and above 1 when it is too much
  | { queue: string[] } // the first one is next
  | { rows: Entry[] } // stored data
  | { table: number[] } // which rows of a big table are read
  | { tokens: number }
  | { count: number } // how many of this part there are
  | { switch: "closed" | "half" | "open" };

type Change = {
  send?: Message[]; // one that starts where the last one ended waits for it
  state?: Record<string, PartState>; // stays until a later step changes it
  on?: string[]; // highlighted parts
  off?: string[]; // not used yet, or not needed
  down?: string[]; // broken
  hot?: string[]; // has too much to do
  big?: string[]; // a stronger machine
  cut?: [string, string]; // a broken link
  open?: [string, string][]; // links that stay open
  notes?: Record<string, string>; // short text under a part
  add?: string[]; // parts that are not drawn before this step
  unlink?: [string, string][]; // links that are gone from this step on
  ask?: Question; // asked before this step, which shows the answer
};
type Frame = [title: string, text: string, change?: Change];

export type SystemLesson = {
  parts: Record<string, { label: string; at: [column: number, row: number] }>;
  links: [string, string][];
  ring?: true; // the links form a circle
  ideas: string[];
  tradeoffs: [label: string, text: string][];
  start?: Record<string, PartState>;
  intro: Frame[];
  running: Frame[];
  ending: Frame[];
};

export type SystemStep = Omit<Change, "state"> & {
  state: Record<string, PartState>;
  hidden: string[]; // parts that are added later
  unlinked: [string, string][];
  result: string;
  reason: string;
};

export function createSystemStory({ start = {}, intro, running, ending }: SystemLesson) {
  let state = start;
  let hidden = [...intro, ...running, ...ending].flatMap(([, , change]) => change?.add ?? []);
  let unlinked: [string, string][] = [];
  const toStep = ([result, reason, change]: Frame): SystemStep => {
    state = { ...state, ...change?.state };
    hidden = hidden.filter((name) => !change?.add?.includes(name));
    unlinked = [...unlinked, ...(change?.unlink ?? [])];
    return { result, reason, ...change, state, hidden, unlinked };
  };
  return createStory(intro.map(toStep), running.map(toStep), ending.map(toStep));
}

export const isSameLink = (a: [string, string], b?: [string, string]) =>
  !!b && a.toSorted().join() === b.toSorted().join();

// The links that are left when the lesson ends.
export function finalLinks({ links, intro, running, ending }: SystemLesson) {
  const gone = [...intro, ...running, ...ending].flatMap(([, , change]) => change?.unlink ?? []);
  return links.filter((link) => !gone.some((other) => isSameLink(link, other)));
}

export const textOf = (entry: Entry) => (typeof entry === "string" ? entry : entry.old);

export function describeState(state: PartState): string {
  if ("load" in state) return state.load > 1 ? "overloaded" : `${Math.round(state.load * 100)}% busy`;
  if ("queue" in state) return `${state.queue.length} waiting`;
  if ("rows" in state) {
    const entries = state.rows.map((entry) => (typeof entry === "string" ? entry : `${entry.old} (old)`));
    return entries.join(" and ") || "empty";
  }
  if ("table" in state) return `${state.table.length} rows read`;
  if ("tokens" in state) return `${state.tokens} tokens`;
  if ("count" in state) return `${state.count} of them`;
  return `switch ${state.switch}`;
}
