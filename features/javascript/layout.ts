import type { Engine, JsStep, MemoryBox, PageBox } from "./step.ts";

// Where everything stands, in pixels. Places are worked out from all steps of a program at once,
// so nothing jumps while it runs.

export type Box = { x: number; y: number; width: number; height: number };

const GAP = 10;
const HEAD = 30; // the name of an area
const ITEM = 34;
const LINE = ITEM + 8;
const most = (counts: number[]) => Math.max(1, ...counts);

// The console is the last thing in both drawings.
export function consoleLayout(steps: JsStep[], top: number, width: number, letter: number) {
  const places: Record<string, Box> = {};
  let x = 14;
  let y = HEAD + 2;
  for (const { id, text } of steps.at(-1)!.prints) {
    const itemWidth = text.length * letter + 20;
    if (x > 14 && x + itemWidth > width - 10) {
      x = 14;
      y += LINE;
    }
    places[id] = { x, y: top + y, width: itemWidth, height: ITEM };
    x += itemWidth + 8;
  }
  return { area: { x: 0, y: top, width, height: y + ITEM + 14 }, places };
}

export type AreaName = keyof Engine | "console";

export function createEngineLayout(steps: JsStep[], width: number) {
  const letter = width < 420 ? 7.9 : 8.5;
  const engines = steps.flatMap(({ engine }) => engine ?? []);
  const half = (width - GAP) / 2;
  const columns = half > 250 ? 2 : 1; // beside each other when there is room
  const rowsFor = (name: keyof Engine) => {
    const count = most(engines.map((engine) => engine[name].length));
    return name === "stack" ? count : Math.ceil(count / columns);
  };
  const heightFor = (...names: (keyof Engine)[]) => HEAD + most(names.map(rowsFor)) * LINE + 8;
  // A program without timers and promises only needs the call stack.
  const isStackOnly = engines.every(({ waiting, promises, tasks }) => waiting.length + promises.length + tasks.length === 0);
  const first = heightFor("stack", "waiting");
  const second = isStackOnly ? -GAP : heightFor("promises", "tasks");
  const areas: Record<keyof Engine, Box> = {
    stack: { x: 0, y: 0, width: isStackOnly ? width : half, height: first },
    waiting: { x: half + GAP, y: 0, width: half, height: first },
    promises: { x: 0, y: first + GAP, width: half, height: second },
    tasks: { x: half + GAP, y: first + GAP, width: half, height: second },
  };
  const screen = consoleLayout(steps, first + second + 2 * GAP, width, letter);

  function placesAt({ engine, prints }: JsStep): Record<string, Box> {
    const places: Record<string, Box> = {};
    for (const name of ["stack", "waiting", "promises", "tasks"] as const) {
      const area = areas[name];
      engine?.[name].forEach(({ id, label }, i) => {
        const itemWidth = Math.min(area.width - 20, label.length * letter + 18);
        const isStack = name === "stack"; // it grows from the bottom
        const slot = isStack ? i : Math.floor(i / columns);
        places[id] = {
          x: isStack ? area.x + (area.width - itemWidth) / 2 : area.x + 10 + (i % columns) * ((area.width - 12) / columns),
          y: isStack ? area.y + area.height - (slot + 1) * LINE - 6 : area.y + HEAD + 2 + slot * LINE,
          width: itemWidth,
          height: ITEM,
        };
      });
    }
    for (const { id } of prints) places[id] = screen.places[id];
    return places;
  }

  const shown: (keyof Engine)[] = isStackOnly ? ["stack"] : ["stack", "waiting", "promises", "tasks"];
  return { areas: { ...areas, console: screen.area }, shown, placesAt, height: screen.area.y + screen.area.height };
}

const TITLE = 28;
const ROW = 26;
export const rowMiddle = (i: number) => TITLE + i * ROW + ROW / 2 - 2;
export const CELL = 30;
export const boxHeight = ({ rows, cells }: Pick<MemoryBox, "rows" | "cells">) =>
  TITLE + (cells ? CELL + 10 : rows.length * ROW + (rows.length > 0 ? 6 : 14));

export type Arrow = { id: string; path: string; kind: "name" | "home" | "this" };

// The names stand on the left, and objects and functions on the right.
export function createMemoryLayout(steps: JsStep[], width: number) {
  const isNarrow = width < 420;
  const side = width < 300 ? 14 : 20; // room for arrows that go around the right side
  const letter = isNarrow ? 7.9 : 8.5;
  const between = width < 300 ? 28 : isNarrow ? 40 : Math.min(150, width * 0.2);
  const boxWidth = Math.min(210, (width - side - between) / 2);
  const left = (width - side - between - 2 * boxWidth) / 2;
  const right = left + boxWidth + between;

  // Each box keeps its place for as long as it lives. A new one takes the first free place.
  const all = steps.map(({ boxes = [] }) => boxes);
  const places: Record<string, Box> = {};
  const heights: Record<string, number> = {};
  for (const box of all.flat()) heights[box.id] = Math.max(heights[box.id] ?? 0, boxHeight(box));
  let bottom = 0;
  for (const boxes of all) {
    for (const { id, kind } of boxes.toSorted((a, b) => order(a) - order(b))) {
      if (places[id]) continue;
      const x = kind === "names" ? left : right;
      const neighbours = boxes.flatMap((box) => (places[box.id]?.x === x ? [places[box.id]] : [])).sort((a, b) => a.y - b.y);
      let y = 0;
      for (const other of neighbours) if (y + heights[id] + 12 > other.y) y = Math.max(y, other.y + other.height + 12);
      places[id] = { x, y, width: boxWidth, height: heights[id] };
      bottom = Math.max(bottom, y + heights[id]);
    }
  }

  function arrowsAt(boxes: MemoryBox[]): Arrow[] {
    return boxes.flatMap(({ id, kind, rows, home }) => {
      const from = places[id];
      const arrows = rows.flatMap(([name, value], i): Arrow[] => {
        if (!("to" in value)) return [];
        const to = places[value.to];
        const start = { x: from.x + from.width - 4, y: from.y + rowMiddle(i) };
        const end = { x: to.x, y: to.y + (name === "this" ? 32 : 13) };
        const arrow = { id: `${id} ${name} ${value.to}`, kind: name === "this" ? ("this" as const) : ("name" as const) };
        if (kind === "names") return [{ ...arrow, path: curve(start, { ...end, x: end.x - 7 }) }];
        // From one box on the right to another one on the right.
        const edge = to.x + to.width;
        return [{ ...arrow, path: `M${start.x} ${start.y} C${edge + 24} ${start.y} ${edge + 24} ${end.y} ${edge + 7} ${end.y}` }];
      });
      if (!home) return arrows;
      const to = places[home];
      const path = curve({ x: from.x - 1, y: from.y + from.height - 10 }, { x: to.x + to.width + 7, y: to.y + 15 });
      return [...arrows, { id: `${id} home`, kind: "home", path }];
    });
  }

  const screen = consoleLayout(steps, bottom + 18, width, letter);
  return { places, arrowsAt, console: screen, height: screen.area.y + screen.area.height };
}

const order = ({ id }: MemoryBox) => Number(/\d+$/.exec(id)?.[0] ?? 0);

type Point = { x: number; y: number };

function curve(a: Point, b: Point) {
  const middle = (a.x + b.x) / 2;
  return `M${a.x} ${a.y} C${middle} ${a.y} ${middle} ${b.y} ${b.x} ${b.y}`;
}

// ---- Time: what happened when, from left to right

const LANE = 22; // events
const BAR = 46;

export function createTimeLayout(steps: JsStep[], width: number) {
  const letter = width < 420 ? 7.3 : 8.5;
  const last = steps.at(-1)!.time!;
  const times = steps.flatMap(({ time }) => [time!.now, ...time!.timers.map(({ to }) => to)]);
  const end = Math.max(100, ...times);
  const gap = [50, 100, 200, 500, 1000].find((size) => end / size <= (width < 420 ? 5 : 8)) ?? 2000;
  const side = 16;
  const xOf = (time: number) => side + (time / end) * (width - 2 * side);

  // Events that stand too close to each other go to another lane.
  const events: Record<string, Box> = {};
  const lanes: number[] = [];
  for (const { id, at, label } of last.events) {
    const itemWidth = Math.max(18, label.length * letter + 12);
    const x = Math.min(width - itemWidth, Math.max(0, xOf(at) - itemWidth / 2));
    let lane = lanes.findIndex((edge) => edge + 4 <= x);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = x + itemWidth;
    events[id] = { x, y: lane * (LANE + 4), width: itemWidth, height: LANE };
  }
  const axis = lanes.length * (LANE + 4) + 10;

  const bars: Record<string, { label: Box; y: number }> = {};
  last.timers.forEach(({ id, label, from }, i) => {
    const y = axis + 30 + i * BAR;
    const labelWidth = label.length * letter + 4;
    bars[id] = { y: y + 20, label: { x: Math.max(0, Math.min(width - labelWidth, xOf(from))), y, width: labelWidth, height: 18 } };
  });
  const bottom = axis + 30 + last.timers.length * BAR;
  const screen = consoleLayout(steps, bottom + 8, width, width < 420 ? 7.9 : 8.5);
  const ticks = Array.from({ length: Math.floor(end / gap) + 1 }, (_, i) => i * gap);
  return { xOf, events, bars, axis, bottom, ticks, console: screen, height: screen.area.y + screen.area.height };
}

// ---- Page: elements inside each other

const PAGE_TITLE = 30;
const LEAF = 42;
const INSIDE = 12;

export function createPageLayout(steps: JsStep[], width: number) {
  const places: Record<string, Box> = {};
  // Elements are only ever added, so the last page has room for all of them.
  const place = (box: PageBox, x: number, y: number, boxWidth: number): number => {
    let height = LEAF;
    if (box.children.length > 0) {
      let inner = y + PAGE_TITLE;
      for (const child of box.children) inner += place(child, x + INSIDE, inner, boxWidth - 2 * INSIDE) + 10;
      height = inner - y + 2;
    }
    places[box.id] = { x, y, width: boxWidth, height };
    return height;
  };
  const pageWidth = Math.min(460, width);
  const bottom = place(steps.at(-1)!.page!, (width - pageWidth) / 2, 0, pageWidth);
  const screen = consoleLayout(steps, bottom + 14, width, width < 420 ? 7.9 : 8.5);
  return { places, console: screen, height: screen.area.y + screen.area.height };
}
