import type { SystemLesson } from "../system/system.ts";
import { createSystemStory, type SystemStep } from "../system/system.ts";

// The pictures a code tour can show beside its program. Each one has the settings a lesson
// starts with, what a step can change, and the state that is drawn.
// `content/TOURS.md` explains every name for people who write lessons.

// A sign in front of a text says how it looks: "*active", "+done", "!broken", "~faded".
export type Look = "idle" | "active" | "done" | "bad" | "faded";
const signs: Record<string, Look> = { "*": "active", "+": "done", "!": "bad", "~": "faded" };

export function readLook(text: string): { look: Look; text: string } {
  const look = signs[text[0]];
  return look && text.length > 1 ? { look, text: text.slice(1) } : { look: "idle", text };
}

// ---- Tree: components, elements or modules inside each other

export type TreeNode = { in?: string; label?: string; tag?: string; has?: string[] };
export type TreeMessage = [from: string, to: string, text: string];
export type TreeConfig = { nodes: Record<string, TreeNode> };
export type TreeChange = {
  add?: Record<string, TreeNode>;
  remove?: string[];
  set?: Record<string, string[]>; // what is written inside a node, until a later step changes it
  on?: string[]; // these four are for one step only
  done?: string[];
  bad?: string[];
  skip?: string[];
  send?: TreeMessage[]; // between a node and the one it is in
  notes?: Record<string, string>;
};
export type TreeState = Pick<TreeChange, "send" | "notes"> & { nodes: Record<string, TreeNode>; looks: Record<string, Look> };

// ---- Screen: what the person sees in the browser

export type ScreenLine = string | string[]; // more than one thing beside each other
export type ScreenConfig = { url?: string; start?: ScreenLine[]; sketch?: true }; // sketch: not compared with the real page
export type ScreenChange = ScreenLine[] | { url?: string; lines?: ScreenLine[] };
export type ScreenState = { url?: string; lines: ScreenLine[] };

export type ScreenKind = "title" | "button" | "input" | "item" | "check" | "link" | "error" | "loading" | "image" | "text";

// "# Title", "[Button]", "(input)", "- item", "[x] check", "@ link", "! error", "~ loading", "% image".
export function readLine(line: string): { kind: ScreenKind; text: string; isOn?: boolean } {
  const check = /^\[( |x)\] (.+)$/.exec(line);
  if (check) return { kind: "check", text: check[2], isOn: check[1] === "x" };
  if (/^\[.+\]$/.test(line)) return { kind: "button", text: line.slice(1, -1) };
  if (/^\(.*\)$/.test(line)) return { kind: "input", text: line.slice(1, -1) };
  const kinds: Record<string, ScreenKind> = { "#": "title", "-": "item", "@": "link", "!": "error", "~": "loading", "%": "image" };
  const kind = line[1] === " " ? kinds[line[0]] : undefined;
  return kind ? { kind, text: line.slice(2) } : { kind: "text", text: line };
}

// ---- Lists: a call stack, queues, state, a cache

export type ListsConfig = { lists: Record<string, string>; rows?: string[][]; start?: Record<string, string[]>; later?: string[] }; // a list in "later" is not there until it has an item
export type ListsChange = Record<string, string[]>; // the items of a list, and "on" for the lists that matter now
export type ListsState = { lists: Record<string, string[]>; on: string[] };

// "id|text" keeps the same item when its text changes.
export function readItem(item: string) {
  const { look, text } = readLook(item);
  const bar = text.indexOf("|");
  return bar > 0 ? { look, id: text.slice(0, bar), text: text.slice(bar + 1) } : { look, id: text, text };
}

// ---- Time: what happens at the same moment, and what waits

export type Bar = [lane: string, from: number, to: number, text?: string, look?: "bad" | "faded" | "done"];
export type TimeConfig = { lanes: string[]; end: number; unit?: string };
export type TimeChange = { now?: number; bars?: Bar[]; marks?: [time: number, text: string][] };
export type TimeState = { now: number; bars: Bar[]; marks: [number, string][] };

// ---- Files: folders and files, and what each one is for

export type FilesConfig = { files: string[]; labels?: Record<string, string> };
export type FilesChange = { add?: string[]; remove?: string[]; on?: string[]; bad?: string[]; labels?: Record<string, string> };
export type FilesState = { files: string[]; labels: Record<string, string>; on: string[]; bad: string[] };

// ---- Table: rows of a database, headers, or types

export type TableConfig = { columns: string[]; start?: string[][] };
export type TableChange = { columns?: string[]; rows?: string[][]; none?: true; on?: number[]; done?: number[]; off?: number[] };
// "none" says that there really are no rows. Without it, an empty table only waits for its rows.
export type TableState = { columns: string[]; rows: string[][]; none: boolean; on: number[]; done: number[]; off: number[] };

// ---- Flow: parts of a system and the messages between them, drawn like a system design lesson

export type FlowConfig = Pick<SystemLesson, "parts" | "links" | "ring" | "start">;
export type FlowChange = NonNullable<SystemLesson["running"][number][2]>;
export type FlowState = Omit<SystemStep, "result" | "reason" | "ask">;

// ---- All of them

type Shared = { title?: string; beside?: true }; // beside: next to the one before, when there is room
export type PanelConfig = Shared &
  (
    | ({ kind: "tree" } & TreeConfig)
    | ({ kind: "screen" } & ScreenConfig)
    | ({ kind: "lists" } & ListsConfig)
    | ({ kind: "time" } & TimeConfig)
    | ({ kind: "files" } & FilesConfig)
    | ({ kind: "table" } & TableConfig)
    | ({ kind: "flow" } & FlowConfig)
  );
export type PanelKind = PanelConfig["kind"];
export type PanelChange = TreeChange | ScreenChange | ListsChange | TimeChange | FilesChange | TableChange | FlowChange;
export type PanelState = TreeState | ScreenState | ListsState | TimeState | FilesState | TableState | FlowState;

// The state of a panel at each step, from the changes of all steps.
export function playPanel(config: PanelConfig, changes: (PanelChange | undefined)[]): PanelState[] {
  if (config.kind === "flow") return playFlow(config, changes as (FlowChange | undefined)[]);
  let state = startOf(config);
  return changes.map((change) => (state = next(config.kind, state, change)));
}

function startOf(config: Exclude<PanelConfig, { kind: "flow" }>): PanelState {
  switch (config.kind) {
    case "tree":
      return { nodes: config.nodes, looks: {} };
    case "screen":
      return { url: config.url, lines: config.start ?? [] };
    case "lists":
      return { lists: { ...Object.fromEntries(Object.keys(config.lists).map((name) => [name, []])), ...config.start }, on: [] };
    case "time":
      return { now: 0, bars: [], marks: [] };
    case "files":
      return { files: config.files, labels: config.labels ?? {}, on: [], bad: [] };
    case "table":
      return { columns: config.columns, rows: config.start ?? [], none: config.start?.length === 0, on: [], done: [], off: [] };
  }
}

function next(kind: PanelKind, before: PanelState, change: PanelChange = {}): PanelState {
  switch (kind) {
    case "tree":
      return nextTree(before as TreeState, change as TreeChange);
    case "screen":
      return nextScreen(before as ScreenState, change as ScreenChange);
    case "lists": {
      const { on = [], ...lists } = change as ListsChange;
      return { lists: { ...calm((before as ListsState).lists), ...lists }, on };
    }
    case "time": {
      const { now, bars, marks } = before as TimeState;
      const added = change as TimeChange;
      return { now: added.now ?? now, bars: [...bars, ...(added.bars ?? [])], marks: [...marks, ...(added.marks ?? [])] };
    }
    case "files": {
      const { files, labels } = before as FilesState;
      const { add = [], remove = [], on = [], bad = [], labels: more } = change as FilesChange;
      return { files: [...files.filter((file) => !remove.includes(file)), ...add], labels: { ...labels, ...more }, on, bad };
    }
    default: {
      const { columns, rows, none } = before as TableState;
      const { on = [], done = [], off = [], ...rest } = change as TableChange;
      if (rest.none) return { columns: rest.columns ?? columns, rows: [], none: true, on, done, off };
      return { columns: rest.columns ?? columns, rows: rest.rows ?? rows, none: rest.rows ? false : none, on, done, off };
    }
  }
}

// An item is only active in the step that says so. Done, broken and faded ones stay like that.
const calm = (lists: Record<string, string[]>) =>
  Object.fromEntries(Object.entries(lists).map(([name, items]) => [name, items.map((item) => (readLook(item).look === "active" ? item.slice(1) : item))]));

function nextTree({ nodes }: TreeState, { add = {}, remove = [], set = {}, on = [], done = [], bad = [], skip = [], send, notes }: TreeChange): TreeState {
  const isGone = (name: string): boolean => remove.includes(name) || (!!nodes[name]?.in && isGone(nodes[name].in!));
  const kept = Object.entries({ ...nodes, ...add }).filter(([name]) => !isGone(name) || name in add);
  const looks: Record<string, Look> = {};
  const mark = (names: string[], look: Look) => names.forEach((name) => (looks[name] = look));
  mark(skip, "faded");
  mark(done, "done");
  mark(on, "active");
  mark(bad, "bad");
  return { nodes: Object.fromEntries(kept.map(([name, node]) => [name, set[name] ? { ...node, has: set[name] } : node])), looks, send, notes };
}

function nextScreen(before: ScreenState, change: ScreenChange): ScreenState {
  return Array.isArray(change) ? { ...before, lines: change } : { url: change.url ?? before.url, lines: change.lines ?? before.lines };
}

function playFlow(config: FlowConfig, changes: (FlowChange | undefined)[]): FlowState[] {
  const running = changes.map((change): SystemLesson["running"][number] => ["", "", change ?? {}]);
  return createSystemStory({ ...config, ideas: [], tradeoffs: [], intro: [], running, ending: [] }).steps;
}
