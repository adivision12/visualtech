import type { MemoryBox, Shown } from "../step.ts";
import { format, FunctionValue, Names, notReady, ObjectValue, outerNames, PromiseValue, PausedValue, type Value } from "./values.ts";

// Turns what a program holds into boxes and arrows. Only what can still be reached is drawn.

export type Root = { names?: Names; run?: FunctionValue; isBoxed?: boolean; returned?: { value: Value } };

type Options = {
  program: Names;
  calls: Root[]; // the running calls, without the program itself
  extra: Value[]; // for what is in use but has no name yet, such as functions in a queue
  showsThis: (names: Names) => boolean;
  showsAll: boolean; // also names whose line has not run
};

// A function that is written in its row, because it has one clear place.
const isDeclared = (value: FunctionValue, program: Names) =>
  value.isClass || value.home?.title !== undefined || (value.node?.type === "FunctionDeclaration" && value.names === program);

// The nearest box with a name that the function uses. Other functions do not count,
// because nearly every function uses some of those.
export function homeOf(value: FunctionValue): { names: Names; name: string } | undefined {
  let found: { names: Names; name: string } | undefined;
  for (const name of outerNames(value)) {
    const names = value.names!.find(name);
    const held = names?.values.get(name);
    if (!names || (held instanceof FunctionValue && (held.isClass || held.node?.type === "FunctionDeclaration"))) continue;
    if (!found || isInside(names, found.names)) found = { names, name };
  }
  return found;
}

function isInside(names: Names, other: Names) {
  for (let some = names.parent; some; some = some.parent) if (some === other) return true;
  return false;
}

const MOST_CELLS = 5;

export function drawMemory({ program, calls, extra, showsThis, showsAll }: Options): MemoryBox[] {
  const found = new Map<string, MemoryBox>();
  const inUse = new Set<Names>();
  for (const { names } of calls) {
    for (let some = names; some && some !== program; some = some.isBlock ? some.parent : undefined) inUse.add(some);
  }

  function show(value: Value | typeof notReady): Shown {
    if (value === notReady) return { text: "not ready" };
    if (value instanceof FunctionValue) return isDeclared(value, program) ? { text: value.isClass ? "class" : "ƒ" } : value.native && !value.bound ? { text: "ƒ" } : { to: value.id };
    if (value instanceof ObjectValue) return { to: value.id };
    if (value instanceof PromiseValue) return { text: "promise" };
    if (value instanceof PausedValue) return { text: "paused" };
    return { text: format(value, true) };
  }

  function visitNames(names: Names, returned?: { value: Value }, isForced = false) {
    if (found.has(names.id)) return;
    const visible = [...names.values].filter(([name]) => showsAll || names.shown.has(name));
    const rows = visible.map(([name, value]): [string, Shown] => [name, show(value)]);
    if (showsThis(names)) rows.unshift(["this", show(names.self)]);
    if (returned && typeof returned.value === "object" && returned.value) rows.push(["return", show(returned.value)]);
    if (rows.length === 0 && !isForced && names !== program) return;
    const look = names === program ? undefined : inUse.has(names) ? "active" : "kept";
    found.set(names.id, { id: names.id, kind: "names", title: names.title, rows, look });
    for (const [, value] of visible) if (value !== notReady) visit(value);
    if (showsThis(names)) visit(names.self);
  }

  function visit(value: Value) {
    if (value instanceof ObjectValue && !found.has(value.id)) {
      const isShort = value.kind === "array" && value.values.size <= MOST_CELLS && value.items.every((item) => !(item instanceof Object) && format(item).length < 4);
      const rows = isShort ? [] : [...value.values].map(([name, inner]): [string, Shown] => [name, show(inner)]);
      if (value.prototype) rows.push(["prototype", { to: value.prototype.id }]);
      const title = value.title ?? (value.kind === "array" ? "array" : "object");
      found.set(value.id, { id: value.id, kind: "object", title, rows, cells: isShort ? value.items.map((item) => format(item)) : undefined });
      value.items.forEach(visit);
      visit(value.prototype);
    }
    if (!(value instanceof FunctionValue)) return;
    if (value.isClass || value.prototype) visit(value.prototype);
    if (isDeclared(value, program) || (value.native && !value.bound) || found.has(value.id)) return;
    const home = value.bound ? undefined : homeOf(value)?.names;
    const rows: MemoryBox["rows"] = value.bound ? [["this", show(value.bound.self)]] : [];
    const look = calls.some(({ run }) => run === value) ? "active" : undefined;
    found.set(value.id, { id: value.id, kind: "function", title: value.title, rows, home: home?.id, look });
    if (value.bound) visit(value.bound.self);
    if (home) visitNames(home);
  }

  visitNames(program);
  for (const { names, run, isBoxed, returned } of calls) {
    // Blocks inside a call are boxes of their own, so draw the outer ones as well.
    const chain: Names[] = [];
    for (let some = names; some && some !== program; some = some.parent) chain.unshift(some);
    for (const some of chain) visitNames(some, some === names ? returned : undefined, some === names && isBoxed);
    visit(run);
    visit(returned?.value);
  }
  extra.forEach(visit);
  // A function can only point to a box that is drawn.
  return [...found.values()].map((box) => (box.home && !found.has(box.home) ? { ...box, home: undefined } : box));
}
