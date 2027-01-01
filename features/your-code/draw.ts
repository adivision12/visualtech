import type { Cell, Row } from "../stage/scene.ts";
import type { TraceStep } from "../trace/lesson.ts";
import { show, type ArrayState, type RecordedStep, type Recording, type Single } from "./recorder.ts";

// Turns a recording into the steps the stage draws. The code is unknown, so every text only says
// what happened, and never why.

const MOST_ARRAYS = 3;
const MOST_SINGLES = 3; // more do not fit under the arrays
const MOST_ENDLESS = 40; // steps of a loop that never ends

type Text = Pick<TraceStep, "result" | "reason">;

const short = (text: string, most = 34) => (text.length > most ? `${text.slice(0, most - 1)}…` : text);

const toCell = (value: unknown): Cell =>
  value === Infinity ? "∞" : value === -Infinity ? "-∞" : (typeof value === "number" ? value : short(typeof value === "string" ? value || '""' : show(value), 9));

const same = (a: unknown, b: unknown) => Object.is(a, b) || show(a) === show(b);

// What a single array went through between two steps.
function arrayChange({ names: [name], cells }: ArrayState, before: unknown[] | undefined): Text | undefined {
  if (!before) {
    return cells.length === 0
      ? { result: `${name} starts empty`, reason: `${name} is a new array with nothing in it.` }
      : { result: `${name} is ready`, reason: `${name} is a new array: ${short(show(cells), 60)}.` };
  }
  const changed = cells.flatMap((cell, i) => (i < before.length && same(cell, before[i]) ? [] : [i]));
  if (cells.length > before.length && changed[0] === before.length) {
    const added = cells.slice(before.length).map(show).join(", ");
    return { result: `Add ${short(added, 20)} to ${name}`, reason: `${name} has ${cells.length} ${cells.length === 1 ? "value" : "values"} now.` };
  }
  if (cells.length !== before.length) {
    return { result: `${name} has ${cells.length} ${cells.length === 1 ? "value" : "values"}`, reason: `It had ${before.length} before this line.` };
  }
  if (changed.length === 0) return undefined;
  const [a, b] = changed;
  const now = (i: number) => `${name}[${i}] changed from ${show(before[i])} to ${show(cells[i])}`;
  if (changed.length === 2 && same(cells[a], before[b]) && same(cells[b], before[a])) {
    return { result: `Swap ${show(before[a])} and ${show(before[b])}`, reason: `${now(a)}, and ${now(b)}.` };
  }
  if (changed.length === 1) return { result: `${name}[${a}]: ${show(before[a])} → ${show(cells[a])}`, reason: `${now(a)}.` };
  return { result: `${changed.length} places change`, reason: `${name} is ${short(show(cells), 60)} now.` };
}

export function draw({ steps, pointers, constants, lastLine }: Recording, expected?: { answer: unknown }): TraceStep[] {
  // A variable that points into an array becomes an arrow, and the others become boxes.
  const arrowNames = new Set([...pointers.map(([variable]) => variable), ...steps.flatMap(({ walks }) => walks.map(({ name }) => name))]);

  // Rows keep their place for the whole run, so nothing jumps.
  const rowNames = new Map<number, string>();
  const arrayRows: string[] = [];
  const seenSingles = new Map<string, Set<string>>();
  for (const { arrays, singles } of steps) {
    for (const { id, names } of arrays) {
      if (!rowNames.has(id)) rowNames.set(id, names[0]);
      if (!arrayRows.includes(rowNames.get(id)!)) arrayRows.push(rowNames.get(id)!);
    }
    for (const [name, value] of Object.entries(singles)) {
      if (arrowNames.has(name) || value === undefined) continue;
      seenSingles.set(name, (seenSingles.get(name) ?? new Set()).add(show(value)));
    }
  }
  arrayRows.splice(MOST_ARRAYS);
  // A constant that never changes says nothing new on the stage. It is still listed beside the code.
  const singleRows = [...seenSingles].filter(([name, values]) => values.size > 1 || !constants.includes(name))
    // The ones that change most often matter most.
    .toSorted(([, a], [, b]) => b.size - a.size).slice(0, MOST_SINGLES).map(([name]) => name);

  const lastCells = new Map<string, unknown[]>();
  const contents = new Map<number, unknown[]>();
  const versions = new Map<string, number>();
  const before = new Map<number, Record<string, Single>>(); // by depth
  const drawn: (TraceStep & { kind: RecordedStep["kind"] })[] = [];

  for (const step of steps) {
    const old = step.kind === "enter" ? step.singles : (before.get(step.depth) ?? {});
    const changedSingles = Object.keys(step.singles).filter((name) => {
      const isNew = !(name in old) || old[name] === undefined;
      return isNew ? step.singles[name] !== undefined && step.kind !== "enter" : !same(old[name], step.singles[name]);
    });
    const changes = [
      ...changedSingles.map((name) => singleChange(name, step, old)),
      ...step.arrays.flatMap((array) => (step.kind === "enter" ? [] : (arrayChange(array, contents.get(array.id)) ?? []))),
    ];
    const text = describe(step, changes);

    for (const { id, cells } of step.arrays) {
      contents.set(id, cells);
      lastCells.set(rowNames.get(id)!, cells);
    }
    before.set(step.depth, step.singles);

    const mentioned = new Set(step.written?.match(/[\w$]+/g) ?? []);
    const walked = step.walks.filter(({ name }) => step.kind === "each" || mentioned.has(name));
    const touched = step.writes.length > 0 ? step.writes : [...step.reads, ...walked];
    const isReturn = step.kind === "return" && step.depth === 1;
    // A wrong answer is marked too, but not in green.
    const mark = (indexes: number[]) => (isReturn && !expected ? { active: [], done: indexes } : { active: indexes, done: [] });
    const rows: Row[] = arrayRows.map((name): Row => {
      const array = step.arrays.find(({ id }) => rowNames.get(id) === name);
      const cells = (array?.cells ?? lastCells.get(name) ?? []).map(toCell);
      const arrows: [string, number][] = array
        ? [
            ...pointers.filter(([, target]) => array.names.includes(target)).map(([variable]): [string, number] => [variable, Number(step.singles[variable] ?? NaN)]),
            ...step.walks.filter((walk) => walk.array === array.id).map(({ name: walker, index }): [string, number] => [walker, index]),
          ]
        : [];
      const marked = array ? touched.filter((one) => one.array === array.id && one.index >= 0 && one.index < cells.length).map(({ index }) => index) : [];
      const isAnswer = isReturn && !!array && Array.isArray(step.value) && same(array.cells, step.value);
      return {
        title: name,
        cells,
        ...mark(isAnswer ? cells.map((_, i) => i) : [...new Set(marked)]),
        pointers: Object.fromEntries(arrows.filter(([, at]) => Number.isInteger(at) && at >= 0 && at < cells.length)),
      };
    });
    for (const name of singleRows) {
      const value = step.singles[name];
      if (changedSingles.includes(name)) versions.set(name, (versions.get(name) ?? 0) + 1);
      const isAnswer = isReturn && step.filled === show(step.value) && value !== undefined && same(value, step.value);
      rows.push({
        title: name,
        small: true,
        // A changed value counts as a new block, so it flies in instead of changing in place.
        ids: value === undefined ? [] : [versions.get(name) ?? 0],
        cells: value === undefined ? [] : [toCell(value)],
        ...mark(isAnswer || changedSingles.includes(name) ? [0] : []),
      });
    }
    if (touched.length === 0) pointAt(rows, [...changedSingles, ...mentioned]);

    const variables = Object.fromEntries([
      ...Object.entries(step.singles).flatMap(([name, value]) => (value === undefined ? [] : [[name, typeof value === "number" ? value : short(show(value), 24)]])),
      ...Object.entries(step.others).map(([name, value]) => [name, short(value, 40)]),
    ]);

    // The first value of a loop's variable, or its next one, and the check after it belong together.
    const previous = drawn.at(-1);
    const source = steps[steps.indexOf(step) - 1];
    if (step.kind === "loop" && previous?.kind === "run" && source?.line === step.line && changedSingles.length === 0) {
      previous.reason = `${step.filled} is ${step.value}, so the loop ${step.value ? "goes on" : "ends"}.`;
      previous.kind = "loop";
      continue;
    }
    drawn.push({ kind: step.kind, line: step.line, rows, variables, ...text });
  }

  if (steps.at(-1)!.kind === "stopped" && drawn.length > MOST_ENDLESS) {
    drawn.splice(MOST_ENDLESS, drawn.length - MOST_ENDLESS - 1);
  }
  const end = drawn.at(-1)!;
  const last = steps.at(-1)!;
  if (last.kind === "run" || last.kind === "if" || last.kind === "loop" || last.kind === "if-else") {
    // The function ended without `return`.
    drawn.push({ ...end, kind: "return", line: lastLine, rows: end.rows.map((row) => ({ ...row, active: [], focus: [] })), result: "Returns nothing", reason: "The function ends without a return, so its answer is undefined." });
  }
  if (expected) {
    const final = drawn.at(-1)!;
    final.reason = `${final.kind === "return" ? "" : `${final.reason} `}The right answer is ${short(show(expected.answer), 60)}.`;
  }
  return drawn.map(({ rows, variables, line, result, reason }) => ({ rows, variables, line, result, reason }));

  // When no block was used, the bubble points at the variable the step is about.
  function pointAt(rows: Row[], names: string[]) {
    for (const name of names) {
      const box = rows.findIndex((row) => row.title === name && row.small && row.cells.length > 0);
      const row = box >= 0 ? box : rows.findIndex(({ pointers = {} }) => name in pointers);
      if (row < 0) continue;
      // An arrow to a box would run over the array above it. The box lights up instead.
      rows.forEach((one, i) => {
        one.focus = i === row && box < 0 ? [one.pointers![name]] : [];
      });
      return;
    }
  }

  function singleChange(name: string, step: RecordedStep, old: Record<string, Single>): Text {
    const value = show(step.singles[name]);
    const isCounted = step.filled !== undefined && step.name === name && step.filled !== value;
    // Where a plain copy came from, such as `largest = values[i]`.
    const isCopied = step.name === name && !isCounted && step.written !== undefined && step.written !== value;
    const why = isCounted ? `${short(step.filled!, 60)} gives ${value}.` : isCopied ? `It is a copy of ${short(step.written!, 40)}.` : "";
    const walk = step.kind === "each" ? step.walks.find((one) => one.name === name) : undefined;
    if (walk) return { result: `${name} is ${value}`, reason: `The loop takes the value at index ${walk.index}.` };
    if (old[name] === undefined) {
      return { result: `${name} is ${value}`, reason: why || `${name} is a new variable.` };
    }
    if (arrowNames.has(name)) return { result: `${name} moves to ${value}`, reason: why || `${name} was ${show(old[name])} before.` };
    return { result: `${name}: ${show(old[name])} → ${value}`, reason: why || `${name} changed from ${show(old[name])} to ${value}.` };
  }

  function describe(step: RecordedStep, changes: Text[]): Text {
    const { kind, filled = "", value, name } = step;
    const condition = filled.length <= 30 ? `${filled} is ${value}` : `The condition is ${value}`;
    switch (kind) {
      case "enter":
        if (step.depth > 1 || steps[0] !== step) {
          return { result: name ? `${name} starts` : "The inner function starts", reason: "The line that called it waits until it is finished." };
        }
        return { result: "Your code starts", reason: "It gets the input and runs line by line." };
      case "if":
        return { result: condition, reason: value ? "So the part inside the if runs." : "So the part inside the if is skipped." };
      case "if-else":
        return { result: condition, reason: value ? "So the first part runs, and the else part is skipped." : "So the else part runs." };
      case "loop":
        return { result: condition, reason: value ? "So the loop goes on." : "So the loop ends." };
      case "return":
        return {
          result: short(`Returns ${show(value)}`),
          reason: step.depth === 1 ? "This is the answer of your code." : "The line that called it goes on with this value.",
        };
      case "error":
        return { result: "Your code stops here", reason: `Error: ${short(step.message ?? "", 90)}.` };
      case "stopped":
        return { result: "Your code never ends", reason: "We stopped it after many steps, because it kept going round." };
      default: {
        if (changes.length === 1) return changes[0];
        if (changes.length > 1) {
          return { result: changes[0].result, reason: changes.map(({ result, reason }, i) => (i === 0 ? reason : `${result}.`)).join(" ") };
        }
        const walk = kind === "each" ? step.walks.find((one) => one.name === name) : undefined;
        if (walk) return { result: `${name} is ${show(step.singles[walk.name])} again`, reason: `The loop takes the value at index ${walk.index}.` };
        const isKept = name && filled;
        return isKept
          ? { result: short(`${name} stays ${show(value ?? step.singles[name])}`), reason: `${short(filled, 60)} gives the value it already has.` }
          : { result: "Nothing changes", reason: `Line ${step.line} runs, but every value stays the same.` };
      }
    }
  }
}
