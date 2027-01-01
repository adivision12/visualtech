import type { DsaContent } from "../../lib/dsa-content.ts";
import { findLine } from "../../lib/find-line.ts";
import { describeNumberProblem } from "../../lib/parse-numbers.ts";
import type { Question } from "../../lib/questions.ts";
import type { Section } from "../../lib/program.ts";

export const CAPACITY = 6;

export type ListNode = { id: number; value: number };

export type ListStep = {
  // Where to draw each node. Row 0 is the list; row 1 is just below it.
  nodes: (ListNode & { slot: number; row: 0 | 1 })[];
  // Node id to the id it points at. A new node has no entry until its next is set.
  next: Record<number, number | null>;
  nullSlot: number;
  head: number | null;
  current: number | null;
  created: number | null;
  removed: number | null;
  method: Method;
  line: number;
  variables: Record<string, number | null>;
  result: string;
  reason: string;
  ask?: Question; // asked before this step, which shows the answer
};

export type LinkedListContent = DsaContent<{
  values: number[];
  insert: [position: number, value: number];
  delete: number; // a position
}>;

// The page shows one method of the program at a time.
type Method = { lines: string[]; section: Section };
export type Methods = Record<"insert" | "delete", Method>;

export function readMethods(code: string[]): Methods {
  const gap = code.indexOf("");
  return {
    insert: { lines: code.slice(0, gap), section: { index: 0, firstLine: 1 } },
    delete: { lines: code.slice(gap + 1), section: { index: 1, firstLine: gap + 2 } },
  };
}

// A list at rest: every node in the top row, pointing at the one after it.
function draw(list: ListNode[], method: Method): ListStep {
  return {
    nodes: list.map((node, slot) => ({ ...node, slot, row: 0 })),
    next: Object.fromEntries(list.map(({ id }, i) => [id, list[i + 1]?.id ?? null])),
    nullSlot: list.length,
    head: list[0]?.id ?? null,
    current: null,
    created: null,
    removed: null,
    method,
    line: 1,
    variables: {},
    result: "",
    reason: "",
  };
}

export function createStartStep(values: number[], methods: Methods): ListStep {
  return {
    ...draw(values.map((value, id) => ({ id, value })), methods.insert),
    result: "Your turn",
    reason: "Each number only knows the next one. Insert or delete one to see what changes.",
  };
}

// Follows the arrows from head, the only way to read a linked list.
export function readList({ nodes, next, head }: ListStep): ListNode[] {
  const list: ListNode[] = [];
  for (let id = head; id !== null; id = next[id]) {
    const { value } = nodes.find((node) => node.id === id)!;
    list.push({ id, value });
  }
  return list;
}

// Walks to the node before `index`, saving a step at each one.
function walk(
  list: ListNode[],
  index: number,
  base: ListStep,
  variables: Record<string, number | null>,
) {
  return list.slice(0, index).map((node, i): ListStep => ({
    ...base,
    current: node.id,
    line: findLine(base.method.lines, i === 0 ? "let current" : "current = current.next;"),
    variables: { ...variables, i: i === 0 ? null : i - 1, current: node.value },
    result: i === 0 ? "Start at head" : "Follow the arrow",
    reason:
      i === index - 1
        ? `${node.value} is just before index ${index}, so stop here.`
        : `Index ${i} holds ${node.value}. There is no shortcut, so keep walking.`,
  }));
}

export function insertSteps(list: ListNode[], index: number, value: number, { insert }: Methods): ListStep[] {
  const id = Math.max(-1, ...list.map((node) => node.id)) + 1;
  const created = { id, value };
  const before = draw(list, insert);
  const after = list[index];
  const variables = { index, value };

  const base: ListStep = {
    ...before,
    // Between its future neighbours, one row down.
    nodes: [...before.nodes, { ...created, slot: Math.max(index - 0.5, 0), row: 1 }],
    created: id,
    variables,
  };
  const steps: ListStep[] = [
    {
      ...base,
      line: findLine(insert.lines, "const node"),
      result: `Create ${value}`,
      reason: "The new node is not in the list yet. Nothing points to it.",
    },
    ...walk(list, index, base, variables),
  ];

  const last = steps.at(-1)!;
  const linked: ListStep = {
    ...last,
    next: { ...base.next, [id]: after?.id ?? null },
    line: findLine(insert.lines, index === 0 ? "node.next = this.head" : "node.next = current.next"),
    result: after ? `Point ${value} at ${after.value}` : `Point ${value} at null`,
    reason: after
      ? "Do this first. Otherwise we would lose the rest of the list."
      : "It will be the last node, so nothing comes after it.",
  };
  steps.push(linked);

  steps.push(
    index === 0
      ? {
          ...linked,
          head: id,
          line: findLine(insert.lines, "this.head = node"),
          result: `Move head to ${value}`,
          reason: `The list now starts at ${value}. No walking was needed.`,
        }
      : {
          ...linked,
          next: { ...linked.next, [list[index - 1].id]: id },
          line: findLine(insert.lines, "current.next = node"),
          result: `Point ${list[index - 1].value} at ${value}`,
          reason: `${value} is now part of the list.`,
        },
  );

  steps.push({
    ...draw(list.toSpliced(index, 0, created), insert),
    created: id,
    line: steps.at(-1)!.line,
    variables,
    result: "Inserted",
    reason: after
      ? "Only two arrows were set. In an array, every number after it would have to move."
      : "Only two arrows were set. Any walking to the end was the slow part.",
  });
  return steps;
}

export function deleteSteps(list: ListNode[], index: number, { delete: remove }: Methods): ListStep[] {
  const target = list[index];
  const after = list[index + 1];
  const variables = { index };
  const base: ListStep = { ...draw(list, remove), removed: target.id, variables };

  const steps: ListStep[] = [
    {
      ...base,
      line: findLine(remove.lines, "if (index === 0)"),
      result: `Delete ${target.value}`,
      reason:
        index === 0
          ? "It is the first node, so only head points to it."
          : "First find the node before it, because that arrow has to change.",
    },
    ...walk(list, index, base, variables),
  ];

  const skipped: ListStep = {
    ...steps.at(-1)!,
    nodes: base.nodes.map((node) => (node.id === target.id ? { ...node, row: 1 } : node)),
  };
  const afterName = after ? String(after.value) : "null";
  steps.push(
    index === 0
      ? {
          ...skipped,
          head: after?.id ?? null,
          line: findLine(remove.lines, "this.head = this.head.next"),
          result: `Move head to ${afterName}`,
          reason: `The list now starts after ${target.value}.`,
        }
      : {
          ...skipped,
          next: { ...base.next, [list[index - 1].id]: after?.id ?? null },
          line: findLine(remove.lines, "current.next = current.next.next"),
          result: `Point ${list[index - 1].value} at ${afterName}`,
          reason: `The arrow now skips ${target.value}.`,
        },
  );

  steps.push({
    ...draw(list.toSpliced(index, 1), remove),
    line: steps.at(-1)!.line,
    variables,
    result: "Deleted",
    reason: `Nothing points to ${target.value} any more, so its memory can be freed.`,
  });
  return steps;
}

// Explains why this action cannot run at this position, if it cannot.
export function describePositionProblem(
  action: "insert" | "delete",
  text: string,
  length: number,
): string | undefined {
  if (action === "delete" && length === 0) {
    return "The list is empty, so there is nothing to delete.";
  }
  if (action === "insert" && length === CAPACITY) {
    return `This page shows up to ${CAPACITY} numbers. Delete one first.`;
  }
  const position = text.trim();
  if (position === "") return "Enter a position.";
  const problem = describeNumberProblem(position);
  if (problem) return problem;

  const last = action === "insert" ? length : length - 1;
  if (Number(position) < 0 || Number(position) > last) {
    return last === 0
      ? `Only position 0 works for ${action} right now.`
      : `Use a position from 0 to ${last} to ${action}.`;
  }
}
