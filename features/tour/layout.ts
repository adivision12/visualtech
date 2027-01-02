import { createSystemLayout, displayHeights } from "../system/layout.ts";
import type { SystemStep } from "../system/system.ts";
import { readItem, readLine, readLook, type FilesState, type FlowConfig, type ListsConfig, type ListsState, type PanelConfig, type PanelState, type ScreenKind, type ScreenLine, type ScreenState, type TableState, type TimeConfig, type TimeState, type TreeNode, type TreeState } from "./panels.ts";
import type { TourStep } from "./tour.ts";

// Where everything stands, in pixels. Places are worked out from all steps at once,
// so nothing jumps while the program runs.

export type Box = { x: number; y: number; width: number; height: number };

const most = (counts: number[], least = 0) => Math.max(least, ...counts);
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const letterOf = (width: number) => (width < 420 ? 7.9 : 8.5); // of the code font

// ---- Tree

const CHIP = 21;
const TREE_GAP = 12;
const LEVEL_GAP = 42;
const NOTE = 20;

export function createTreeLayout(states: TreeState[], width: number) {
  const letter = letterOf(width);
  const all: Record<string, TreeNode> = {};
  const sizes: Record<string, { width: number; height: number; note: number }> = {};
  for (const { nodes, notes } of states) {
    for (const [name, node] of Object.entries(nodes)) {
      all[name] = node;
      const { label = name, tag, has = [] } = node;
      const before = sizes[name] ?? { width: 52, height: 0, note: 0 };
      const needed = most([label.length * letter + 18, ...has.map((text) => text.length * (letter - 0.7) + 20), tag ? tag.length * 6.6 + 26 : 0]);
      sizes[name] = {
        width: Math.max(before.width, needed),
        height: Math.max(before.height, 32 + has.length * CHIP + (has.length ? 5 : 0)),
        note: notes?.[name] ? NOTE : before.note,
      };
    }
  }
  const names = Object.keys(all);
  const childrenOf = (name?: string) => names.filter((other) => all[other].in === name);
  const levelOf = (name: string): number => (all[name].in ? levelOf(all[name].in!) + 1 : 0);
  const room = (name: string): number => Math.max(sizes[name].width, sum(childrenOf(name).map(room)) + TREE_GAP * Math.max(0, childrenOf(name).length - 1));
  const roots = childrenOf(undefined);
  const needed = sum(roots.map(room)) + TREE_GAP * (roots.length - 1);
  // A small tree in a wide place spreads out a little.
  const spread = Math.min(1.7, Math.max(1, width / needed));
  const start = (width - needed * spread) / 2;

  const levels = Math.max(...names.map(levelOf)) + 1;
  const tops: number[] = [];
  let y = names.some((name) => all[name].tag && levelOf(name) === 0) ? 10 : 2;
  for (let level = 0; level < levels; level++) {
    tops.push(y);
    const inside = names.filter((name) => levelOf(name) === level).map((name) => sizes[name]);
    y += most(inside.map(({ height, note }) => height + note)) + (level < levels - 1 ? LEVEL_GAP : 2);
  }

  const places: Record<string, Box> = {};
  const place = (name: string, left: number) => {
    const { width: own, height } = sizes[name];
    places[name] = { x: start + (left + room(name) / 2) * spread - own / 2, y: tops[levelOf(name)], width: own, height };
    const children = childrenOf(name);
    let x = left + (room(name) - sum(children.map(room)) - TREE_GAP * Math.max(0, children.length - 1)) / 2;
    for (const child of children) {
      place(child, x);
      x += room(child) + TREE_GAP;
    }
  };
  let x = 0;
  for (const root of roots) {
    place(root, x);
    x += room(root) + TREE_GAP;
  }

  // From a node to the one inside it, or back.
  const line = (from: string, to: string) => {
    const isDown = all[to].in === from;
    const [up, down] = isDown ? [places[from], places[to]] : [places[to], places[from]];
    const a = { x: up.x + up.width / 2, y: up.y + up.height + 2 };
    const b = { x: down.x + down.width / 2, y: down.y - 7 };
    const bend = (b.y - a.y) / 2;
    return isDown
      ? `M${a.x} ${a.y} C${a.x} ${a.y + bend} ${b.x} ${b.y - bend} ${b.x} ${b.y}`
      : `M${b.x} ${b.y + 5} C${b.x} ${b.y - bend} ${a.x} ${a.y + bend} ${a.x} ${a.y + 5}`;
  };
  return { height: y, places, line };
}

// ---- Screen

const lineHeights: Record<ScreenKind, number> = { title: 28, text: 22, item: 22, check: 24, link: 22, error: 30, button: 34, input: 34, loading: 18, image: 54 };
export const SCREEN_GAP = 7;
const ADDRESS = 28;
const heightOfLine = (line: ScreenLine) => most([line].flat().map((text) => lineHeights[readLine(text).kind]));

export function createScreenLayout(states: ScreenState[]) {
  const top = states.some(({ url }) => url) ? ADDRESS : 0;
  const heights = states.map(({ lines }) => sum(lines.map(heightOfLine)) + SCREEN_GAP * Math.max(0, lines.length - 1));
  return { top, height: top + 24 + most(heights, 40), heightOfLine };
}

// About how wide a line is.
export function lineWidth(line: ScreenLine) {
  const parts = [line].flat().map((text) => {
    const { kind, text: shown } = readLine(text);
    const extra = { title: 0, button: 24, input: 30, item: 14, check: 26, link: 0, error: 20, loading: 8, image: 40, text: 0 }[kind];
    return shown.length * (kind === "title" ? 9.6 : 7.5) + extra;
  });
  return sum(parts) + 8 * (parts.length - 1);
}

// ---- Lists

const LIST_HEAD = 28;
const LIST_ITEM = 30;
const LIST_GAP = 6;
const AREA_GAP = 10;

export function createListsLayout(config: ListsConfig, states: ListsState[], width: number, available = 0) {
  const isTight = width < 300;
  const [letter, pad, room] = isTight ? [6.7, 5, 6] : [letterOf(width) - 0.4, 8, 12];
  const names = Object.keys(config.lists);
  const rows = config.rows ?? Array.from({ length: Math.ceil(names.length / 2) }, (_, i) => names.slice(i * 2, i * 2 + 2));
  const areas: Record<string, Box> = {};
  const flat = new Set(rows.filter((row) => row.length === 1).map(([name]) => name)); // has the whole width, so its items go beside each other

  const inside = (name: string, items: string[]) => {
    const { x, y, width } = areas[name];
    const places: Record<string, Box> = {};
    let left = x + pad;
    let top = y + LIST_HEAD;
    for (const item of items) {
      const { id, text } = readItem(item);
      const own = text.length * letter + 18;
      if (flat.has(name) && left > x + pad && left + own > x + width - pad) {
        left = x + pad;
        top += LIST_ITEM + LIST_GAP;
      }
      places[id] = { x: left, y: top, width: flat.has(name) ? own : width - pad * 2, height: LIST_ITEM };
      if (flat.has(name)) left += own + LIST_GAP;
      else top += LIST_ITEM + LIST_GAP;
    }
    return places;
  };

  let y = 0;
  for (const row of rows) {
    const own = (width - AREA_GAP * (row.length - 1)) / row.length;
    row.forEach((name, i) => (areas[name] = { x: i * (own + AREA_GAP), y, width: own, height: 0 }));
    const bottoms = row.flatMap((name) => states.flatMap(({ lists }) => Object.values(inside(name, lists[name])).map((box) => box.y + box.height)));
    const height = most(bottoms, y + LIST_HEAD + LIST_ITEM) + 9 - y;
    row.forEach((name) => (areas[name].height = height));
    y += height + AREA_GAP;
  }
  // The last row fills the room that is left.
  const extra = Math.max(0, available - (y - AREA_GAP));
  for (const name of rows.at(-1)!) areas[name].height += extra;
  return {
    height: y - AREA_GAP + extra,
    isTight,
    areas,
    placesAt: ({ lists }: ListsState): Record<string, Box> => Object.assign({}, ...names.map((name) => inside(name, lists[name]))),
    // The text has to fit into its box.
    fits: (name: string, text: string) => text.length * letter + room <= areas[name].width - pad * 2,
  };
}

// ---- Time

const LANE = 50;
const AXIS = 24;

export function createTimeLayout({ lanes, end }: TimeConfig, states: TimeState[], width: number) {
  const hasMarks = states.some(({ marks }) => marks.length > 0);
  const top = hasMarks ? 26 : 4;
  const xOf = (time: number) => 4 + (time / end) * (width - 8);
  const step = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000].find((size) => end / size <= 5) ?? end / 4;
  return {
    height: top + lanes.length * LANE + AXIS,
    top,
    axis: top + lanes.length * LANE,
    xOf,
    lane: (name: string) => top + lanes.indexOf(name) * LANE,
    ticks: Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => i * step),
  };
}

// ---- Files

export const FILE_ROW = 27;
export type FileRow = { path: string; name: string; depth: number; isFolder: boolean };

// Every folder once, with what is inside it below it.
export function fileRows(files: string[]): FileRow[] {
  const rows: FileRow[] = [];
  for (const file of files) {
    const parts = file.split("/").filter(Boolean);
    parts.forEach((name, depth) => {
      const isFolder = depth < parts.length - 1 || file.endsWith("/");
      const path = parts.slice(0, depth + 1).join("/") + (isFolder ? "/" : "");
      if (rows.some((row) => row.path === path)) return;
      const parent = parts.slice(0, depth).join("/") + "/";
      const last = depth === 0 ? rows.length - 1 : rows.findLastIndex((row) => row.path === parent || row.path.startsWith(parent));
      rows.splice(last + 1, 0, { path, name, depth, isFolder });
    });
  }
  return rows;
}

export function createFilesLayout(states: FilesState[], width: number) {
  const letter = letterOf(width) - 0.4;
  // All files that are ever there keep their row.
  const rows = fileRows([...new Set(states.flatMap(({ files }) => files))]);
  const indent = width < 420 ? 14 : 18;
  return {
    height: rows.length * FILE_ROW + 2,
    rows,
    indent,
    fits: ({ path, name, depth }: FileRow) => depth * indent + 26 + name.length * letter + most(states.map(({ labels }) => (labels[path] ? labels[path].length * 7 + 26 : 0))) <= width,
  };
}

// ---- Table

export const TABLE_ROW = 30;
const TABLE_HEAD = 26;

export function createTableLayout(states: TableState[], width: number) {
  const isSmall = width < 300;
  const letter = isSmall ? 7.25 : 7.85; // text-xs and 0.8125rem of the code font
  const count = most(states.map(({ columns }) => columns.length));
  const needs = Array.from({ length: count }, (_, i) =>
    most(states.flatMap(({ columns, rows }) => [columns[i] ?? "", ...rows.map((row) => readLook(row[i] ?? "").text)]).map((text) => text.length * letter + 13)),
  );
  const needed = sum(needs);
  return { height: TABLE_HEAD + most(states.map(({ rows }) => rows.length), 1) * TABLE_ROW, head: TABLE_HEAD, isSmall, needed, shares: needs.map((need) => need / needed) };
}

// ---- Flow

export function createFlowLayout(config: FlowConfig, states: PanelState[], width: number) {
  const displays = displayHeights(states as SystemStep[]);
  return { ...createSystemLayout(config, displays, width), displays };
}

// ---- The console, and all panels together

const PANEL_GAP = 12;
const PADDING = 12;
const TITLE = 26;
const COLUMN = 240; // the least room that a column needs
const WORTH = 50; // what two columns have to save, because one is easier to follow
const framed = ["tree", "time", "files", "table"]; // the others have a border of their own
const CONSOLE = "console";

function panelHeight(config: PanelConfig, states: PanelState[], width: number): number {
  switch (config.kind) {
    case "tree":
      return createTreeLayout(states as TreeState[], width).height;
    case "screen":
      return createScreenLayout(states as ScreenState[]).height;
    case "lists":
      return createListsLayout(config, states as ListsState[], width).height;
    case "time":
      return createTimeLayout(config, states as TimeState[], width).height;
    case "files":
      return createFilesLayout(states as FilesState[], width).height;
    case "table":
      return createTableLayout(states as TableState[], width).height;
    case "flow":
      return createFlowLayout(config, states, width).height;
  }
}

// Is every text of a picture readable at this width?
function panelFits(config: PanelConfig, states: PanelState[], width: number): boolean {
  switch (config.kind) {
    case "tree": {
      const { places } = createTreeLayout(states as TreeState[], width);
      return Object.values(places).every(({ x, width: own }) => x >= 0 && x + own <= width);
    }
    case "screen":
      return (states as ScreenState[]).every(({ lines }) => lines.every((line) => lineWidth(line) <= width - 24));
    case "lists": {
      const { fits, areas } = createListsLayout(config, states as ListsState[], width);
      return (
        Object.entries(config.lists).every(([name, title]) => title.length * 7.4 <= areas[name].width - 16) &&
        (states as ListsState[]).every(({ lists }) => Object.entries(lists).every(([name, items]) => items.every((item) => fits(name, readItem(item).text))))
      );
    }
    case "time": {
      const { xOf } = createTimeLayout(config, states as TimeState[], width);
      return (states.at(-1) as TimeState).bars.every(([, from, to, text = ""]) => text.length * 7 + 4 <= xOf(to) - xOf(from));
    }
    case "files": {
      const { rows, fits } = createFilesLayout(states as FilesState[], width);
      return rows.every(fits);
    }
    case "table":
      return createTableLayout(states as TableState[], width).needed <= width;
    case "flow":
      return Math.max(...Object.values(config.parts).map(({ at }) => at[0])) < 2;
  }
}

// A long line of the console goes on in the next one, at a space.
export function wrapPrint(text: string, width: number) {
  const most = Math.floor((width - 40) / letterOf(width));
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines.at(-1)!;
    if (line && line.length + 1 + word.length > most) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

export function consolePlaces(steps: Pick<TourStep, "prints">[], width: number) {
  const letter = letterOf(width);
  const [item, pitch] = width < 420 ? [27, 32] : [30, 36];
  const places: Record<string, Box> = {};
  let bottom = 0;
  for (const prints of new Set(steps.map(({ prints }) => prints))) {
    let x = 12;
    let y = 30;
    let tallest = item;
    for (const { id, text } of prints) {
      const lines = wrapPrint(text, width);
      const own = Math.max(...lines.map(({ length }) => length)) * letter + 20;
      const height = item + (lines.length - 1) * 18;
      if (x > 12 && (x + own > width - 8 || height > tallest)) {
        x = 12;
        y += tallest + pitch - item;
        tallest = item;
      }
      tallest = Math.max(tallest, height);
      places[id] = { x, y, width: own, height };
      x += own + 7;
    }
    bottom = Math.max(bottom, y + tallest);
  }
  return { places, height: bottom + 11 };
}

export type Place = { outer: Box; inner: Box; hasFrame: boolean };

// Below each other, or a part of them in two columns when that makes the picture clearly shorter.
function arrange(count: number, full: number[], half: number[], canShare: boolean[]) {
  const stack = (heights: number[]) => sum(heights) + PANEL_GAP * Math.max(0, heights.length - 1);
  let best = { from: count, split: count, to: count, cost: stack(full) - WORTH };
  for (let from = 0; from < count; from++) {
    for (let to = from + 2; to <= count && canShare.slice(from, to).every(Boolean); to++) {
      for (let split = from + 1; split < to; split++) {
        const [left, right] = [stack(half.slice(from, split)), stack(half.slice(split, to))];
        const height = stack([...full.slice(0, from), Math.max(left, right), ...full.slice(to)]);
        const cost = height + Math.abs(left - right) * 0.15; // columns of about the same height look better
        if (cost < best.cost) best = { from, split, to, cost };
      }
    }
  }
  return best;
}

// With more `room` than it needs, every row of the picture gets a part of it.
export function createTourLayout(panels: Record<string, PanelConfig>, steps: TourStep[], width: number, room = 0) {
  const hasConsole = steps.some(({ prints }) => prints.length > 0);
  const names = [...Object.keys(panels), ...(hasConsole ? [CONSOLE] : [])];
  const statesOf = (name: string) => steps.map((step) => step.panels[name]);

  // The room around a picture, for its border and its title.
  const edgesOf = (name: string) => {
    const { kind, title } = panels[name];
    const hasFrame = framed.includes(kind);
    const pad = hasFrame ? PADDING : 0;
    return { hasFrame, pad, top: title ? TITLE + (hasFrame ? 6 : 0) : pad };
  };
  const heightAt = (name: string, own: number) => {
    if (name === CONSOLE && hasConsole) return consolePlaces(steps, own).height;
    const { pad, top } = edgesOf(name);
    return top + panelHeight(panels[name], statesOf(name), own - pad * 2) + pad;
  };
  const fitsAt = (name: string, own: number) => (name === CONSOLE && hasConsole) || panelFits(panels[name], statesOf(name), own - edgesOf(name).pad * 2);

  const column = Math.floor((width - PANEL_GAP) / 2);
  const full = names.map((name) => heightAt(name, width));
  const canSplit = column >= COLUMN;
  const half = canSplit ? names.map((name) => heightAt(name, column)) : full;
  const { from, split, to } = arrange(names.length, full, half, names.map((name) => canSplit && fitsAt(name, column)));

  const places: Record<string, Place> = {};
  let console: Box | undefined;
  const put = (name: string, x: number, y: number, own: number, height: number, room = height) => {
    if (name === CONSOLE && hasConsole) {
      console = { x, y, width: own, height: room };
      return;
    }
    const { hasFrame, pad, top } = edgesOf(name);
    const { kind } = panels[name];
    const extra = room - height;
    // A picture with a fixed size stands in the middle of the room, and the others fill it.
    const isFixed = ["tree", "time", "flow"].includes(kind);
    const inner = { x: x + pad, y: y + top + (isFixed ? extra / 2 : 0), width: own - pad * 2, height: height - top - pad + (isFixed ? 0 : extra) };
    places[name] = { outer: { x, y, width: own, height: room }, inner, hasFrame };
  };
  // Places pictures below each other. Each gets its part of the extra room, and the last one also what is left.
  const stackUp = (start: number, end: number, x: number, top: number, own: number, heights: number[], extra: number, left = 0) => {
    let y = top;
    for (let i = start; i < end; i++) {
      const height = heights[i] + extra + (i === end - 1 ? left : 0);
      put(names[i], x, y, own, heights[i], height);
      y += height + PANEL_GAP;
    }
    return y;
  };

  const heightOf = (heights: number[], start: number, end: number) => sum(heights.slice(start, end)) + PANEL_GAP * Math.max(0, end - start - 1);
  const [left, right] = [heightOf(half, from, split), heightOf(half, split, to)];
  const shared = Math.max(left, right); // the height of the two columns
  const rows = [...full.slice(0, from), ...(to > from ? [shared] : []), ...full.slice(to)];
  const extra = Math.max(0, room - heightOf(rows, 0, rows.length)) / rows.length;

  let y = stackUp(0, from, 0, 0, width, full, extra);
  if (to > from) {
    stackUp(from, split, 0, y, column, half, extra / (split - from), shared - left);
    stackUp(split, to, width - column, y, column, half, extra / (to - split), shared - right);
    y = stackUp(to, names.length, 0, y + shared + extra + PANEL_GAP, width, full, extra);
  }
  return { height: y - PANEL_GAP, places, console, prints: console ? consolePlaces(steps, console.width).places : {} };
}
