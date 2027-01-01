import type { SortStep } from "./step";
import { toneFor } from "./tone";

const ROW_REM = 4.25;
const NODE_REM = 2.75;

// Where an array position sits in the tree: x is a percentage, y is in rem.
function placeInTree(position: number) {
  const level = Math.floor(Math.log2(position + 1));
  const slots = 2 ** level;
  const slot = position + 1 - slots;
  return { x: ((slot + 0.5) / slots) * 100, y: level * ROW_REM };
}

export function TreeView({ step }: { step: SortStep }) {
  const { items, sorted } = step;
  const depth = placeInTree(items.length - 1).y + NODE_REM;
  const drawn = items
    .map((item, position) => ({ ...item, position }))
    .toSorted((a, b) => a.id - b.id);

  return (
    <div
      aria-hidden="true"
      className="@container relative mx-auto w-full max-w-2xl"
      style={{ height: `${depth}rem` }}
    >
      <svg className="absolute inset-0 size-full stroke-stage-line" strokeWidth={2}>
        {items.map((_, position) => {
          // A sorted number has left the heap, so it has no line to a parent.
          if (position === 0 || sorted.includes(position)) return null;
          const child = placeInTree(position);
          const parent = placeInTree(Math.floor((position - 1) / 2));
          return (
            <line
              key={position}
              x1={`${parent.x}%`}
              y1={`${parent.y + NODE_REM / 2}rem`}
              x2={`${child.x}%`}
              y2={`${child.y + NODE_REM / 2}rem`}
            />
          );
        })}
      </svg>
      {drawn.map(({ id, value, position }) => {
        const { x, y } = placeInTree(position);
        return (
          <div
            key={id}
            className="absolute top-0 left-0 motion-safe:transition-transform motion-safe:duration-[calc(600ms*var(--pace,1))] motion-safe:ease-spring"
            style={{ transform: `translate(calc(${x}cqw - 50%), ${y}rem)` }}
          >
            <div className={`piece size-11! rounded-full! ${toneFor(step, position)}`}>{value}</div>
          </div>
        );
      })}
    </div>
  );
}
