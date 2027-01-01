import type { DsaContent } from "../../lib/dsa-content.ts";
import { findLine } from "../../lib/find-line.ts";

export const CAPACITY = 8;

// The id stays with a number, so the page can slide it and tell equal ones apart.
export type Item = { id: number; value: number };

export type State = {
  items: Item[]; // stack: bottom to top. queue: front to back.
  nextId: number;
  touched: Item | null; // the number the last action used
  touchedLabel: string;
  line: number;
  result: string;
  reason: string;
};

export type Action =
  | { type: "add"; value: number }
  | { type: "remove" }
  | { type: "peek" }
  | { type: "reset" };

// In the lesson file: a number adds it.
export type StructureContent = DsaContent<{ actions: (number | "remove" | "peek")[] }>;

type Structure = {
  addName: string;
  addedName: string;
  removeName: string;
  exitName: string; // where numbers leave: "top" or "front"
  exitIndex: (items: Item[]) => number;
  addReason: (value: number, previous?: number) => string;
  removeReason: (value: number, next?: number) => string;
};

export const structures = {
  stack: {
    addName: "Push",
    addedName: "Pushed",
    removeName: "Pop",
    exitName: "top",
    exitIndex: (items) => items.length - 1,
    addReason: (value, previous) =>
      previous === undefined
        ? `${value} is the only number, so it is the top.`
        : `${value} is the new top. ${previous} has to wait until ${value} leaves.`,
    removeReason: (value, next) =>
      next === undefined
        ? `${value} was the last number, so the stack is now empty.`
        : `${value} was added last, so it leaves first. ${next} is the top now.`,
  },
  queue: {
    addName: "Enqueue",
    addedName: "Enqueued",
    removeName: "Dequeue",
    exitName: "front",
    exitIndex: () => 0,
    addReason: (value, previous) =>
      previous === undefined
        ? `${value} is the only number, so it is at the front.`
        : `${value} joins at the back, behind ${previous}.`,
    removeReason: (value, next) =>
      next === undefined
        ? `${value} was the last number, so the queue is now empty.`
        : `${value} has waited longest, so it leaves first. Everyone moves up and ${next} is at the front.`,
  },
} satisfies Record<string, Structure>;

export type StructureName = keyof typeof structures;

export function createState(name: StructureName, code: string[]): State {
  const items = [3, 8, 5].map((value, id) => ({ id, value }));
  return {
    items,
    nextId: items.length,
    touched: null,
    touchedLabel: "",
    line: findLine(code, "items = []"),
    result: "Your turn",
    reason: "3 was added first, then 8, then 5. Guess which one leaves first, then try it.",
  };
}

// Returns the next state and never changes the old one.
export function applyAction(name: StructureName, state: State, action: Action, code: string[]): State {
  if (action.type === "reset") return createState(name, code);

  const structure: Structure = structures[name];
  const { exitName, exitIndex, addName, addedName } = structure;
  const { items } = state;
  const addLine = findLine(code, "this.items.push(value)");

  if (action.type === "add") {
    if (items.length === CAPACITY) {
      return {
        ...state,
        touched: null,
        line: addLine,
        result: "No room left",
        reason: `This page shows up to ${CAPACITY} numbers. Remove one, then ${addName.toLowerCase()} again.`,
      };
    }
    const added = { id: state.nextId, value: action.value };
    return {
      items: [...items, added],
      nextId: state.nextId + 1,
      touched: added,
      touchedLabel: "added",
      line: addLine,
      result: `${addedName} ${added.value}`,
      reason: structure.addReason(added.value, items.at(-1)?.value),
    };
  }

  const removing = action.type === "remove";
  const line = findLine(
    code,
    removing ? (name === "stack" ? "items.pop()" : "items.shift()") : "items.at(",
  );
  const position = exitIndex(items);
  const target = items[position];

  if (!target) {
    return {
      ...state,
      touched: null,
      line,
      result: "Nothing to return",
      reason: `The ${name} is empty. Check its size before you take something out.`,
    };
  }

  if (!removing) {
    return {
      ...state,
      touched: target,
      touchedLabel: exitName,
      line,
      result: `The ${exitName} is ${target.value}`,
      reason: "Peek only looks. Nothing was removed.",
    };
  }

  const rest = items.filter((item) => item.id !== target.id);
  return {
    ...state,
    items: rest,
    touched: target,
    touchedLabel: "removed",
    line,
    result: `Returned ${target.value}`,
    reason: structure.removeReason(target.value, rest[exitIndex(rest)]?.value),
  };
}
