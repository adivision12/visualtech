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

// ---- Lists

const LIST_HEAD = 28;
const LIST_ITEM = 30;
const LIST_GAP = 6;
const AREA_GAP = 10;

export function createListsLayout(config: ListsConfig, states: ListsState[], width: number) {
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
  return {
    height: y - AREA_GAP,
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
const BESIDE = 560; // from here on there is room for two
const framed = ["tree", "time", "files", "table"]; // the others have a border of their own

export function panelHeight(config: PanelConfig, states: PanelState[], width: number): number {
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

export function createTourLayout(panels: Record<string, PanelConfig>, steps: TourStep[], width: number) {
  const rows: string[][] = [];
  for (const [name, { beside }] of Object.entries(panels)) {
    if (beside && width >= BESIDE && rows.length) rows.at(-1)!.push(name);
    else rows.push([name]);
  }
  const places: Record<string, Place> = {};
  let y = 0;
  for (const row of rows) {
    const own = (width - PANEL_GAP * (row.length - 1)) / row.length;
    const heights = row.map((name, i) => {
      const config = panels[name];
      const hasFrame = framed.includes(config.kind);
      const [side, top, bottom] = [hasFrame ? PADDING : 0, config.title ? TITLE + (hasFrame ? 6 : 0) : hasFrame ? PADDING : 0, hasFrame ? PADDING : 0];
      const x = i * (own + PANEL_GAP);
      const inner = { x: x + side, y: y + top, width: own - side * 2, height: 0 };
      inner.height = panelHeight(config, steps.map((step) => step.panels[name]), inner.width);
      places[name] = { outer: { x, y, width: own, height: top + inner.height + bottom }, inner, hasFrame };
      return places[name].outer.height;
    });
    for (const name of row) {
      if (places[name].hasFrame) {
        const { outer, inner } = places[name];
        // The smaller one of two is in the middle of its frame.
        if (!["files", "table"].includes(panels[name].kind)) inner.y += (Math.max(...heights) - outer.height) / 2;
        outer.height = Math.max(...heights);
      }
    }
    y += Math.max(...heights) + PANEL_GAP;
  }
  const hasConsole = steps.some(({ prints }) => prints.length > 0);
  const { places: prints, height } = hasConsole ? consolePlaces(steps, width) : { places: {}, height: 0 };
  const console = hasConsole ? { x: 0, y, width, height } : undefined;
  return { height: hasConsole ? y + height : y - PANEL_GAP, places, console, prints };
}
