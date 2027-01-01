import { CAPACITY, readList, type ListStep } from "./linked-list";

const SLOTS = CAPACITY + 1; // the extra one is for null
const NODE_WIDTH = 0.66; // part of a slot
const NODE_REM = 3;
const ROW_REM = [3, 8.5]; // top of each row

type Point = { x: number; y: number }; // x in slots, y in rem
type Place = { slot: number; row: 0 | 1 };

const toCqw = (slots: number) => `${(slots * 100) / SLOTS}cqw`;

const slide = "motion-safe:transition-transform motion-safe:duration-[calc(600ms*var(--pace,1))] motion-safe:ease-spring";

// Arrows go side to side within a row, and bottom to top between rows.
function arrowEnds(from: Place, to: Place): [Point, Point] {
  const a = { x: from.slot + 0.5, y: ROW_REM[from.row] };
  const b = { x: to.slot + 0.5, y: ROW_REM[to.row] };

  if (from.row === to.row) {
    const y = a.y + NODE_REM / 2;
    return [
      { x: a.x + NODE_WIDTH / 2, y },
      { x: b.x - NODE_WIDTH / 2 - 0.03, y },
    ];
  }
  const goingUp = from.row === 1;
  return [
    { x: a.x + (goingUp ? 0.2 : 0), y: goingUp ? a.y : a.y + NODE_REM },
    { x: b.x - (goingUp ? 0 : 0.2), y: goingUp ? b.y + NODE_REM + 0.2 : b.y - 0.2 },
  ];
}

// CSS works out the length and angle, because x and y use different units.
function Arrow({ from, to, faded }: { from: Place; to: Place; faded: boolean }) {
  const [start, end] = arrowEnds(from, to);
  const dx = toCqw(end.x - start.x);
  const dy = `${end.y - start.y}rem`;

  return (
    <div
      className={`absolute top-0 left-0 h-0.75 origin-left -translate-y-1/2 transition-opacity duration-[calc(500ms*var(--pace,1))] after:absolute after:top-1/2 after:right-0 after:size-2 after:-translate-y-1/2 after:rotate-45 after:border-t-3 after:border-r-3 after:border-stage-line motion-safe:transition-[left,top,width,rotate,opacity] starting:opacity-0 ${
        faded ? "opacity-30" : ""
      } bg-stage-line`}
      style={{
        left: toCqw(start.x),
        top: `${start.y}rem`,
        width: `hypot(${dx}, ${dy})`,
        rotate: `atan2(${dy}, ${dx})`,
      }}
    />
  );
}

function Label({ name, place, line }: { name: string; place: Place; line: 0 | 1 }) {
  const y = place.row === 0 ? line * 1.5 : ROW_REM[1] + NODE_REM + 0.1;
  return (
    <div
      className={`absolute top-0 left-0 text-center text-sm leading-6 ${slide}`}
      style={{ width: toCqw(1), transform: `translate(${toCqw(place.slot)}, ${y}rem)` }}
    >
      <span className="inline-block rounded-full bg-pointer px-2 leading-5.5 font-semibold text-stage">{name}</span>
    </div>
  );
}

export function ListView({ step }: { step: ListStep }) {
  const { nodes, next, nullSlot, head, current, created, removed } = step;
  const end: Place = { slot: nullSlot, row: 0 };
  const placeOf = (id: number | null) => nodes.find((node) => node.id === id) ?? end;
  const values = readList(step).map((node) => node.value);
  // In id order, so React keeps each element and CSS can slide it.
  const drawn = nodes.toSorted((a, b) => a.id - b.id);

  function toneFor(id: number, row: 0 | 1) {
    if (id === current) return "piece-active";
    if (id === created) return "piece-done";
    if (id === removed && row === 1) return "piece-out";
    return "piece-idle";
  }

  return (
    <div
      role="img"
      aria-label={`Linked list: ${[...values, "null"].join(", then ")}.`}
      className="@container relative mx-auto w-full max-w-3xl"
      style={{ height: `${ROW_REM[1] + NODE_REM + 1.75}rem` }}
    >
      {drawn.map((node) => {
        const target = next[node.id];
        if (target === undefined) return null;
        const isLeaving = node.id === removed && node.row === 1;
        return <Arrow key={node.id} from={node} to={placeOf(target)} faded={isLeaving} />;
      })}
      {drawn.map(({ id, value, slot, row }) => (
        <div
          key={id}
          className={`absolute top-0 left-0 ${slide}`}
          style={{
            width: toCqw(NODE_WIDTH),
            height: `${NODE_REM}rem`,
            transform: `translate(${toCqw(slot + (1 - NODE_WIDTH) / 2)}, ${ROW_REM[row]}rem)`,
          }}
        >
          <div
            className={`pop piece text-sm sm:text-xl ${toneFor(id, row)}`}
          >
            {value}
          </div>
        </div>
      ))}
      <div
        className={`absolute top-0 left-0 flex items-center justify-center text-sm text-stage-muted sm:text-lg ${slide}`}
        style={{
          width: toCqw(1),
          height: `${NODE_REM}rem`,
          transform: `translate(${toCqw(nullSlot)}, ${ROW_REM[0]}rem)`,
        }}
      >
        null
      </div>
      <Label name="head" place={placeOf(head)} line={0} />
      {current !== null && <Label name="current" place={placeOf(current)} line={1} />}
    </div>
  );
}
