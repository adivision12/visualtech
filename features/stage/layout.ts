import type { Edge, Row, Scene } from "./scene.ts";

export type Box = { x: number; y: number; width: number; height: number };
type EdgeLayout = Pick<Edge, "label" | "tone"> & { path: string; directed: boolean; x: number; y: number };
type PointerMark = { name: string; x: number; y: number; stem: number };
export type RowLayout = {
  row: Row;
  title?: { text: string; x: number; y: number; centred: boolean };
  boxes: Box[];
  slots: Box[]; // places that are empty right now
  indexes: { x: number; y: number }[];
  pointers: PointerMark[];
  frame?: Box;
  tube?: Box;
  area?: Box;
  water: (Box | undefined)[];
  links: string[];
  arrows: string[]; // from the blocks a value was worked out from
  names: { text: string; x: number; y: number; isActive: boolean }[];
  edges: EdgeLayout[];
  badges: { text: string; x: number; y: number }[];
  base?: Box; // the board under a peg
};
export type SceneLayout = {
  rows: RowLayout[];
  bubble: Box & { arrows: string[] };
};

const BUBBLE_TOP = 6;
const ARROW_ROOM = 46;
const TITLE = 28;
const ROW_GAP = 22;
const INDEX_ROOM = 26;
const POINTER_STEM = 16;
const POINTER_LINE = 24;
const BAR_FOOT = 30; // the lowest part of a bar, which holds its number
const BAR_ROOM = 120; // the height of the biggest number above that
const DISC = 26;
const SMALL = 34;
const NAME_ROOM = 104; // for the name beside a small row
const ARC = 30; // for arrows that go over the blocks
const HEAD = 24; // for the names above a board
const LEVEL = 74; // between two levels of a tree
const NODE = 48;

const round = (value: number) => Math.round(value * 10) / 10;
const centre = (box: Box) => box.x + box.width / 2;
const pointerWidth = (name: string) => name.length * 8 + 16;

// A curve that leaves downwards and arrives downwards.
const drop = (x1: number, y1: number, x2: number, y2: number) => {
  const bend = Math.max(10, (y2 - y1) * 0.5);
  return `M${round(x1)} ${round(y1)} C${round(x1)} ${round(y1 + bend)} ${round(x2)} ${round(y2 - bend)} ${round(x2)} ${round(y2)}`;
};

// The curve a copied value follows from one block to another.
export function flightPath(from: Box, to: Box) {
  const down = to.y >= from.y;
  const start = { x: centre(from), y: down ? from.y + from.height : from.y };
  const end = { x: centre(to), y: down ? to.y - 4 : to.y + to.height + 4 };
  const bend = (end.y - start.y) * 0.6;
  return `M${round(start.x)} ${round(start.y)} C${round(start.x)} ${round(start.y + bend)} ${round(end.x)} ${round(end.y - bend)} ${round(end.x)} ${round(end.y)}`;
}

const usesBars = (rows: Row[]) =>
  rows.some(({ look }) => look === "bars") &&
  rows.every(({ cells }) => cells.every((cell) => Number(cell) >= 0));

// Puts names under each other only where they would overlap.
function pointerLines(targets: { name: string; x: number }[]) {
  const lines: { from: number; to: number }[][] = [];
  return targets.map(({ name, x }) => {
    const half = pointerWidth(name) / 2;
    let line = lines.findIndex((taken) => taken.every(({ from, to }) => x + half < from || x - half > to));
    if (line < 0) line = lines.push([]) - 1;
    lines[line].push({ from: x - half, to: x + half });
    return line;
  });
}

// Plans room for the biggest version of every row, so nothing below a row moves
// between steps. Then gives the exact place of everything on each step.
export function createLayout(scenes: Scene[], width: number, withBubble = true) {
  const rowCount = Math.max(...scenes.map(({ rows }) => rows.length));
  const longest = Math.max(...scenes.map(({ bubble }) => bubble.length));
  const bubbleHeight = longest * 10.5 + 40 > width ? 68 : 46;
  const hasTargets = scenes.some(({ rows }) => findTargets(rows) !== undefined);
  let y = withBubble ? BUBBLE_TOP + bubbleHeight + (hasTargets ? ARROW_ROOM : 24) : 6;

  const plans = Array.from({ length: rowCount }, (_, r) => {
    const first = scenes.find(({ rows }) => rows[r])!.rows[r];
    const look = first.look ?? (first.columns ? "board" : "blocks");
    // Pegs share one floor and one scale, so each is planned with the others.
    const versions = scenes.flatMap(({ rows }) =>
      look === "pegs" ? rows.filter((row) => row.look === "pegs") : (rows[r] ?? []),
    );
    const bars = look === "bars" && usesBars(versions);
    const slots = Math.max(1, ...versions.map(({ cells }) => cells.length));
    const biggest = Math.max(
      1,
      ...versions.flatMap(({ cells, water = [] }) => cells.map((cell, i) => (Number(cell) || 0) + (water[i] ?? 0))),
    );
    const isPeg = look === "pegs";
    if (look === "graph") return planGraph(first, versions);
    const isWide = look === "chips";
    const columns = isWide
      ? Math.min(slots, Math.max(2, Math.floor(width / 118)))
      : (first.columns ?? slots);
    // The name of a small row stands beside it when there is room.
    const isBeside = !!first.small && !!first.title && (width - NAME_ROOM) / slots >= 26;
    const side = first.names ? Math.max(...first.names.rows.map((name) => name.length)) * 8 + 10 : 0;
    const hasArcs = !first.columns && versions.some(({ from }) => from?.length);
    const pitch = Math.min(
      first.small ? 46 : { blocks: 68, bars: 68, stack: 68, nodes: 104, chips: 132, board: 58, pegs: width / 3 }[look],
      (width - (isBeside ? NAME_ROOM : Math.max(side, 8))) / columns,
    );
    const gap = look === "nodes" ? pitch * 0.36 : pitch < 46 ? 4 : 8;
    const size = pitch - gap;
    const height = isPeg ? DISC : first.small ? Math.min(SMALL, Math.max(28, size)) : isWide ? 44 : look === "board" ? size : Math.min(52, Math.max(40, size));
    const left = isPeg ? (r % 3) * pitch : isBeside ? NAME_ROOM : side + (width - side - columns * pitch) / 2;

    const titleTop = isBeside ? y + height / 2 - 12 : y;
    const top = y + (first.title && !isPeg && !isBeside ? TITLE : 0) + (versions.some(({ raised }) => raised != null) ? 30 : 0) + (hasArcs ? ARC : 0) + (first.names ? HEAD : 0);
    const barRoom = bars ? BAR_FOOT + BAR_ROOM : height;
    const place = (index: number): Box => ({
      x: left + (index % columns) * pitch + gap / 2,
      y: top + Math.floor(index / columns) * (height + gap),
      width: size,
      height,
    });
    const lines = Math.max(
      0,
      ...versions.map(({ pointers = {} }) =>
        Math.max(
          0,
          ...pointerLines(
            Object.entries(pointers).map(([name, target]) => ({ name, x: centre(place(target)) })),
          ).map((line) => line + 1),
        ),
      ),
    );
    const showIndexes = (look === "blocks" || look === "bars") && !first.hideIndexes && !first.small;
    const body = isPeg
      ? slots * (DISC + 3) + 34
      : bars
        ? barRoom
        : Math.ceil(slots / columns) * (height + gap) - gap;
    const under = (showIndexes ? INDEX_ROOM : 0) + (lines ? POINTER_STEM + lines * POINTER_LINE : 0);
    const bottom = top + body + under;
    // Pegs stand side by side, so only the last one moves the next row down.
    if (!isPeg || r % 3 === 2) y = bottom + (first.small ? 14 : ROW_GAP);

    return { look, columns, bars, slots, biggest, size, pitch, left, gap, top, body, place, showIndexes, barRoom, isPeg, titleTop };
  });

  // Nodes are as big as fits between the two closest ones of any step.
  function planGraph(first: Row, versions: Row[]) {
    const all = versions.flatMap(({ places = [] }) => places);
    const columns = Math.max(...all.map(([x]) => x)) + 1;
    const pitch = Math.min(96, (width - 8) / columns);
    const room = versions.flatMap(({ places = [] }) =>
      places.flatMap(([x, y], i) =>
        places.slice(i + 1).map((b) => Math.max(Math.abs(b[0] - x) * pitch, Math.abs(b[1] - y) * LEVEL) - 5),
      ),
    );
    const size = Math.min(NODE, ...room);
    const left = (width - columns * pitch) / 2;
    const titleTop = y;
    const top = y + (first.title ? TITLE : 0);
    const body = Math.max(...all.map(([, level]) => level)) * LEVEL + size;
    y = top + body + ROW_GAP;
    const placeOf = ([x, level]: [number, number]): Box => ({
      x: Math.min(Math.max(left + (x + 0.5) * pitch - size / 2, 0), width - size),
      y: top + level * LEVEL,
      width: size,
      height: size,
    });
    return { look: "graph" as const, titleTop, placeOf };
  }

  function layoutRow(row: Row, r: number): RowLayout {
    const plan = plans[r];
    if ("placeOf" in plan) {
      const boxes = (row.places ?? []).map(plan.placeOf);
      return {
        row,
        title: row.title ? { text: row.title, x: 0, y: plan.titleTop, centred: false } : undefined,
        boxes,
        slots: [],
        indexes: [],
        pointers: [],
        water: [],
        links: [],
        arrows: [],
        names: [],
        edges: (row.edges ?? []).map((edge) => edgeLayout(edge, boxes, row.directed)),
        badges: (row.badges ?? []).flatMap((text, i) =>
          text === null ? [] : [{ text, x: boxes[i].x + boxes[i].width - 3, y: boxes[i].y - 7 }],
        ),
      };
    }
    const { place, top, body, barRoom } = plan;
    const unit = BAR_ROOM / plan.biggest;

    const boxes = row.cells.map((cell, i): Box => {
      const box = place(i);
      if (plan.isPeg) {
        const wide = ((plan.pitch - 14) * (0.35 + (0.65 * Number(cell)) / plan.biggest));
        return {
          x: plan.left + (plan.pitch - wide) / 2,
          y: top + body - 34 - (i + 1) * (DISC + 3),
          width: wide,
          height: DISC,
        };
      }
      if (plan.bars) {
        const height = BAR_FOOT + Number(cell) * unit;
        return { ...box, y: top + barRoom - height - (row.raised === i ? 28 : 0), height };
      }
      return row.raised === i ? { ...box, y: box.y - 28 } : box;
    });
    const slotBox = (i: number) => (plan.bars ? { ...place(i), y: top + barRoom - BAR_FOOT, height: BAR_FOOT } : place(i));
    const floor = top + body;

    const targets = Object.entries(row.pointers ?? {})
      .filter(([, target]) => target >= 0 && target < plan.slots)
      .map(([name, target]) => ({ name, x: centre(place(target)) }));
    const lines = pointerLines(targets);
    const pointers = targets.map(({ name, x }, i) => {
      const above = floor + (plan.showIndexes ? INDEX_ROOM : 0);
      // Names near the edge stay on the stage.
      const half = pointerWidth(name) / 2;
      return {
        name,
        x: Math.min(Math.max(x, half), width - half),
        y: above + POINTER_STEM + lines[i] * POINTER_LINE,
        stem: POINTER_STEM + lines[i] * POINTER_LINE,
      };
    });

    const [from, to] = row.range ?? [0, -1];
    const frame =
      from <= to && from >= 0 && !plan.isPeg
        ? {
            x: place(from).x - 5,
            y: top - 6,
            width: place(Math.min(to, plan.slots - 1)).x + plan.size - place(from).x + 10,
            height: body + 12,
          }
        : undefined;

    const area = plan.bars && row.area && row.area[2] > 0
      ? {
          x: place(row.area[0]).x,
          y: floor - BAR_FOOT - row.area[2] * unit,
          width: place(row.area[1]).x + plan.size - place(row.area[0]).x,
          height: row.area[2] * unit,
        }
      : undefined;

    return {
      row,
      title: row.title
        ? plan.isPeg
          ? { text: row.title, x: plan.left + plan.pitch / 2, y: floor - 24, centred: true }
          : { text: row.title, x: 0, y: plan.titleTop, centred: false }
        : undefined,
      boxes,
      slots: plan.isPeg || plan.look === "chips" || plan.look === "nodes"
        ? []
        : Array.from({ length: plan.slots - row.cells.length }, (_, i) => slotBox(row.cells.length + i)),
      indexes: plan.showIndexes
        ? row.cells.map((_, i) => ({ x: centre(place(i)), y: floor + 8 }))
        : [],
      pointers,
      frame,
      tube:
        plan.look === "stack"
          ? { x: plan.left - 6, y: top - 6, width: plan.slots * plan.pitch + 12, height: body + 12 }
          : undefined,
      area,
      water: boxes.map((box, i) => {
        const amount = plan.bars ? (row.water?.[i] ?? 0) : 0;
        return amount > 0 ? { ...box, y: box.y - amount * unit, height: amount * unit } : undefined;
      }),
      links: (row.links ?? []).flatMap((target, i) =>
        target === null || !boxes[i] || !boxes[target] ? [] : [linkPath(boxes[i], boxes[target], i, target, plan.look === "nodes")],
      ),
      arrows: (row.from ?? []).flatMap((source) => {
        const [from, to] = [boxes[source], boxes[row.active?.[0] ?? -1]];
        return from && to ? [row.columns ? stepPath(from, to) : arcPath(from, to)] : [];
      }),
      names: namesOf(row, place, plan.columns),
      edges: [],
      badges: [],
      base: plan.isPeg
        ? { x: plan.left + 6, y: floor - 34, width: plan.pitch - 12, height: 6 }
        : undefined,
    };
  }

  return {
    height: y - ROW_GAP + 8,
    at(index: number): SceneLayout {
      const { rows, bubble } = scenes[index];
      const placed = rows.map(layoutRow);
      const target = findTargets(rows);
      const points = (target?.indexes ?? []).map((i) => {
        const { row, boxes } = placed[target!.row];
        // In a table it stops above the column, so it covers no numbers.
        const isTable = row.from && row.columns;
        const top = isTable ? boxes[i % row.columns!].y - (row.names ? HEAD : 0) : boxes[i].y;
        return { x: centre(boxes[i]), y: top - 7 };
      });
      const middle = points.length
        ? points.reduce((sum, { x }) => sum + x, 0) / points.length
        : width / 2;
      const bubbleWidth = Math.min(width, bubble.length * 10.5 + 40);
      const x = Math.min(Math.max(middle - bubbleWidth / 2, 0), width - bubbleWidth);
      const edge = Math.min(22, bubbleWidth / 2);
      return {
        rows: placed,
        bubble: {
          x,
          y: BUBBLE_TOP,
          width: bubbleWidth,
          height: bubbleHeight,
          arrows: points.map((point) => {
            const start = Math.min(Math.max(point.x, x + edge), x + bubbleWidth - edge);
            return drop(start, BUBBLE_TOP + bubbleHeight, point.x, point.y);
          }),
        },
      };
    },
  };
}

// The blocks a step talks about. Many neighbours count as one, at their middle.
export function findTargets(rows: Row[]) {
  for (const [r, row] of rows.entries()) {
    const usable = (indexes: number[] = []) => indexes.filter((i) => i >= 0 && i < row.cells.length);
    if (row.focus) {
      const focus = usable(row.focus);
      if (focus.length === 0) continue;
      return { row: r, indexes: focus.slice(0, 3) };
    }
    const active = usable(row.active);
    const done = usable(row.done);
    const named = [...new Set(usable(Object.values(row.pointers ?? {})))];
    if (active.length > 3) return { row: r, indexes: [active.toSorted((a, b) => a - b)[Math.floor(active.length / 2)]] };
    for (const some of [active, done, named]) {
      if (some.length > 0 && some.length <= 3) return { row: r, indexes: some };
    }
  }
}

// The names of columns stand above a board and those of rows on its left.
function namesOf({ names, active = [] }: Row, place: (index: number) => Box, columns: number) {
  if (!names) return [];
  const target = active.length === 1 ? active[0] : -1;
  return [
    ...names.columns.map((text, c) => ({
      text,
      x: centre(place(c)),
      y: place(c).y - HEAD,
      isActive: target >= 0 && target % columns === c,
    })),
    ...names.rows.map((text, r) => {
      const box = place(r * columns);
      return {
        text,
        x: box.x - 6 - text.length * 4,
        y: box.y + box.height / 2 - 10,
        isActive: target >= 0 && Math.floor(target / columns) === r,
      };
    }),
  ];
}

// Over the blocks in between, from the top of one block to the top of another.
function arcPath(from: Box, to: Box) {
  const x1 = centre(from);
  const x2 = centre(to) + Math.min(14, to.width * 0.3) * (from.x < to.x ? -1 : 1);
  const top = from.y - ARC - 4;
  return `M${round(x1)} ${round(from.y - 2)} C${round(x1)} ${round(top)} ${round(x2)} ${round(top)} ${round(x2)} ${round(to.y - 4)}`;
}

// A short straight arrow between two squares of a board. It leaves both numbers readable.
function stepPath(from: Box, to: Box) {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.max(Math.abs(dx), Math.abs(dy));
  const point = (box: Box, share: number) =>
    `${round(centre(box) + (dx / length) * box.width * share)} ${round(box.y + box.height / 2 + (dy / length) * box.height * share)}`;
  return `M${point(from, 0.26)} L${point(to, -0.48)}`;
}

// A straight line from the rim of one round node to the rim of the other.
function edgeLayout({ from, to, label, tone }: Edge, boxes: Box[], directed = false): EdgeLayout {
  const a = { x: centre(boxes[from]), y: boxes[from].y + boxes[from].height / 2 };
  const b = { x: centre(boxes[to]), y: boxes[to].y + boxes[to].height / 2 };
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const radius = boxes[from].width / 2;
  const at = (distance: number) => ({
    x: round(a.x + ((b.x - a.x) * distance) / length),
    y: round(a.y + ((b.y - a.y) * distance) / length),
  });
  const start = at(radius + 2);
  const end = at(length - radius - (directed ? 7 : 2));
  const middle = at(length * 0.46);
  return { path: `M${start.x} ${start.y} L${end.x} ${end.y}`, directed, label, tone, ...middle };
}

function linkPath(from: Box, to: Box, i: number, target: number, isNode: boolean) {
  const y = from.y + from.height / 2;
  if (isNode && Math.abs(target - i) === 1) {
    const right = target > i;
    const start = right ? from.x + from.width + 2 : from.x - 2;
    const end = right ? to.x - 5 : to.x + to.width + 5;
    return `M${round(start)} ${round(y)} L${round(end)} ${round(y)}`;
  }
  // A link that jumps goes over the nodes in between, or loops onto itself.
  const [x1, x2] = target === i ? [centre(from) + 12, centre(from) - 12] : [centre(from), centre(to) + (to.x < from.x ? 16 : -16)];
  const top = from.y - 34;
  return `M${round(x1)} ${round(from.y)} C${round(x1)} ${round(top)} ${round(x2)} ${round(top)} ${round(x2)} ${round(to.y - 5)}`;
}
