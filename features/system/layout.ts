import type { Message, PartState, SystemLesson, SystemStep } from "./system.ts";

const HEAD = 76; // the icon above the name
const FLAT_HEAD = 50; // the icon beside the name
const FLAT = 136; // from this width on, both fit beside each other
const PADDING = 6;
const NOTE_ROOM = 42; // between two parts, for a note and an arrow
export const TRAVEL = 1000; // how long a message is on its way

type Point = { x: number; y: number };

const displayHeight = (state: PartState) => {
  if ("rows" in state) return Math.max(1, state.rows.length) * 21 + 7;
  if ("table" in state) return 54;
  return 36;
};

// The height each part keeps for its display during the whole lesson.
export function displayHeights(steps: SystemStep[]): Record<string, number> {
  const heights: Record<string, number> = {};
  for (const { state } of steps) {
    for (const [name, value] of Object.entries(state)) {
      heights[name] = Math.max(heights[name] ?? 0, displayHeight(value));
    }
  }
  return heights;
}

export function createSystemLayout(
  { parts, ring }: Pick<SystemLesson, "parts" | "ring">,
  displays: Record<string, number>,
  width: number,
) {
  const names = Object.keys(parts);
  const places = names.map((name) => parts[name].at);
  const columns = Math.max(...places.map(([column]) => column)) + 1;
  const rows = Math.max(...places.map(([, row]) => row)) + 1;
  const pitch = width / columns;
  const partWidth = Math.min(168, pitch * 0.74);
  const isFlat = partWidth >= FLAT;
  const heightOf = (name: string) => (isFlat ? FLAT_HEAD : HEAD) + (displays[name] ? displays[name] + PADDING : 0);

  // Only parts that stand above each other need room between them.
  const needs = names.flatMap((name) =>
    names
      .filter((other) => parts[other].at[0] === parts[name].at[0] && parts[other].at[1] > parts[name].at[1])
      .map((other) => ((heightOf(name) + heightOf(other)) / 2 + NOTE_ROOM) / (parts[other].at[1] - parts[name].at[1])),
  );
  const rowPitch = Math.max(76, ...needs);
  const reach = (name: string) => (heightOf(name) + NOTE_ROOM) / 2;
  const top = Math.max(...names.map((name) => reach(name) - parts[name].at[1] * rowPitch));
  const height = Math.max(...names.map((name) => top + parts[name].at[1] * rowPitch + reach(name)));
  const centre = (name: string): Point => {
    const [column, row] = parts[name].at;
    return { x: (column + 0.5) * pitch, y: top + row * rowPitch };
  };
  const box = (name: string) => {
    const { x, y } = centre(name);
    const height = heightOf(name);
    return { left: x - partWidth / 2, top: y - height / 2, width: partWidth, height };
  };

  const isInside = ({ x, y }: Point, name: string, margin: number) => {
    const { left, top, width, height } = box(name);
    return x > left - margin && x < left + width + margin && y > top - margin && y < top + height + margin;
  };

  // A quarter of the circle, clockwise.
  function arc(from: string, to: string): Point[] {
    const middle = { x: width / 2, y: top + ((rows - 1) / 2) * rowPitch };
    const radius = { x: pitch, y: ((rows - 1) / 2) * rowPitch };
    const a = centre(from);
    const b = centre(to);
    const start = Math.atan2((a.y - middle.y) / radius.y, (a.x - middle.x) / radius.x);
    let end = Math.atan2((b.y - middle.y) / radius.y, (b.x - middle.x) / radius.x);
    if (end < start) end += 2 * Math.PI;
    return Array.from({ length: 41 }, (_, i) => {
      const angle = start + ((end - start) * i) / 40;
      return { x: middle.x + radius.x * Math.cos(angle), y: middle.y + radius.y * Math.sin(angle) };
    });
  }

  // The line from the edge of one part to the edge of the other.
  function line(from: string, to: string): string {
    const a = centre(from);
    const b = centre(to);
    const [fromPlace, toPlace] = [parts[from].at, parts[to].at];
    if (ring) {
      const points = arc(from, to).filter((point) => !isInside(point, from, 3) && !isInside(point, to, 7));
      return toPath(points);
    }
    if (fromPlace[0] === toPlace[0]) {
      const side = b.y > a.y ? 1 : -1;
      return `M${a.x} ${a.y + side * (heightOf(from) / 2 + 3)} L${b.x} ${b.y - side * (heightOf(to) / 2 + 7)}`;
    }
    const side = b.x > a.x ? 1 : -1;
    const start = a.x + side * (partWidth / 2 + 3);
    const end = b.x - side * (partWidth / 2 + 7);
    const bend = (end - start) / 2;
    return `M${start} ${a.y} C${start + bend} ${a.y} ${end - bend} ${b.y} ${end} ${b.y}`;
  }

  // A message starts inside one part and ends inside the other.
  function journey(from: string, to: string): string {
    if (ring) return toPath(arc(from, to));
    const a = centre(from);
    const b = centre(to);
    return `M${a.x} ${a.y} L${line(from, to).slice(1)} L${b.x} ${b.y}`;
  }

  return { height, isFlat, box, line, journey };
}

const toPath = (points: Point[]) =>
  points.map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

// When each message leaves, in milliseconds. A reply waits for its question,
// messages on the same line follow each other, and others from one part leave together.
export function departures(messages: Message[]): number[] {
  const times: number[] = [];
  messages.forEach(([from, to], i) => {
    const previous = messages[i - 1];
    if (!previous) times.push(0);
    else if (previous[0] === from && previous[1] === to) times.push(times[i - 1] + 170);
    else if (previous[1] === from) times.push(times[i - 1] + TRAVEL);
    else if (previous[0] === from) times.push(times[i - 1]);
    else times.push(0);
  });
  return times;
}
