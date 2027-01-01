import type { SortStep } from "./step";

// The same colours as the blocks above the tree.
export function toneFor({ active, sorted, range }: SortStep, position: number) {
  if (active.includes(position)) return "piece-active";
  if (sorted.includes(position)) return "piece-done";
  const inRange = !range || (position >= range[0] && position <= range[1]);
  return inRange ? "piece-idle" : "piece-out";
}
