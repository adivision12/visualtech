import type { CSSProperties } from "react";
import { flightPath, type Box, type RowLayout, type SceneLayout } from "./layout.ts";
import type { Row } from "./scene.ts";
import type { Block } from "./track.ts";

type SceneViewProps = {
  layout: SceneLayout;
  previous?: SceneLayout; // the step before, to see what moved
  blocks: Block[][];
  previousBlocks?: Block[][];
  bubble?: string;
  stepKey: number; // replays the arrows on each step
  size: { width: number; height: number };
};

const at = ({ x, y }: { x: number; y: number }): CSSProperties => ({
  transform: `translate(${x}px, ${y}px)`,
});

const glide = "absolute top-0 left-0 motion-safe:transition-transform motion-safe:duration-[calc(600ms*var(--pace,1))] motion-safe:ease-spring";

function toneFor({ active, done, out, from, range, columns, cells }: Row, index: number) {
  if (active?.includes(index)) return "piece-active";
  if (done?.includes(index)) return "piece-done";
  if (from?.includes(index)) return "piece-source";
  if (out?.includes(index) || (from && cells[index] === "")) return "piece-out";
  if (cells[index] === "~") return "piece-water";
  if (range && (index < range[0] || index > range[1])) return "piece-out";
  if (cells[index] === "null") return "piece-out";
  // The empty places of a chess board alternate.
  const isDark = columns && ((index % columns) + Math.floor(index / columns)) % 2 === 1;
  if (isDark && cells[index] === "") return "piece-out";
  return "piece-idle";
}

function describe({ title, cells, badges, edges, directed, names, columns = 1 }: Row) {
  if (names) {
    const lines = names.rows.map((name, r) => `${name || "nothing"}: ${cells.slice(r * columns, (r + 1) * columns).filter((cell) => cell !== "").join(", ") || "empty"}`);
    return `${title ?? "Table"}. ${lines.join("; ")}.`;
  }
  const values = cells.map((cell, i) => (badges?.[i] ? `${cell} (${badges[i]})` : cell)).filter((cell) => cell !== "");
  const lines = edges?.map(({ from, to, label }) => `${cells[from]} ${directed ? "to" : "and"} ${cells[to]}${label === undefined ? "" : `, weight ${label}`}`);
  return `${title ?? "Array"}: ${values.join(", ") || "empty"}.${lines?.length ? ` Connected: ${lines.join("; ")}.` : ""}`;
}

// Draws one step. It holds no state, so it works on the server as well.
export function SceneView({ layout, previous, blocks, previousBlocks, bubble, stepKey, size }: SceneViewProps) {
  const boxesBefore = new Map<string, Box>();
  previousBlocks?.forEach((row, r) =>
    row.forEach(({ id }, i) => {
      const box = previous?.rows[r]?.boxes[i];
      if (box) boxesBefore.set(id, box);
    }),
  );
  const drawn = layout.rows.flatMap(({ boxes, row }, r) =>
    boxes.map((box, i) => {
      const { id, from } = blocks[r][i];
      const before = boxesBefore.get(id);
      return {
        id,
        box,
        cell: row.cells[i],
        look: row.look,
        tone: toneFor(row, i),
        shift: before && row.look !== "bars" ? box.x - before.x : 0,
        // A number that was just worked out pops into its place.
        isNew: !!row.from && !!previous && previous.rows[r]?.row.cells[i] !== row.cells[i] && row.cells[i] !== "",
        source: from && layout.rows[from.row].boxes[from.index],
      };
    }),
  );
  const movers = drawn.filter(({ shift }) => Math.abs(shift) > 1).length;
  const flights = drawn.flatMap(({ source, box }) => (source ? [flightPath(source, box)] : []));
  const arrows = layout.rows.flatMap((row) => row.arrows);
  const stillHere = new Set(drawn.map(({ id }) => id));
  const gone = (previousBlocks ?? []).flatMap((row, r) =>
    row.flatMap(({ id }, i) => {
      const rowBefore = previous?.rows[r];
      return stillHere.has(id) || !rowBefore ? [] : [{ id, box: rowBefore.boxes[i], cell: rowBefore.row.cells[i], look: rowBefore.row.look }];
    }),
  );

  return (
    <div
      role="img"
      aria-label={layout.rows.map(({ row }) => describe(row)).join(" ")}
      className="relative"
      style={size}
    >
      {layout.rows.map((row, r) => (
        <Backdrop key={r} row={row} />
      ))}
      {gone.map(({ id, box, cell, look }) => (
        <div key={`gone ${id} ${stepKey}`} className="absolute top-0 left-0 motion-reduce:hidden" style={{ ...at(box), width: box.width, height: box.height }}>
          <div className={`piece-idle leave ${shapeOf(look)}`}>{cell}</div>
        </div>
      ))}
      {/* In id order, so React keeps each element and CSS can slide it. */}
      {drawn
        .toSorted((a, b) => a.id.localeCompare(b.id))
        .map(({ id, box, cell, look, tone, shift, source, isNew }) => {
          const hops = movers <= 4 && Math.abs(shift) > 1;
          const motion = source ? "fly" : hops ? "hop" : isNew ? "pop" : "";
          return (
            <div key={id} className={glide} style={{ ...at(box), width: box.width, height: box.height, zIndex: hops && shift > 0 ? 2 : 1 }}>
              <div
                key={motion ? stepKey : "still"}
                className={`${motion} size-full`}
                style={
                  {
                    "--fly-x": source && `${source.x - box.x}px`,
                    "--fly-y": source && `${source.y - box.y}px`,
                    "--hop": shift > 0 ? "-2.4rem" : "0.9rem",
                  } as CSSProperties
                }
              >
                <div className={`${tone} ${shapeOf(look)} ${textSize(cell, box)}`}>{cell}</div>
              </div>
            </div>
          );
        })}
      {layout.rows.map((row, r) => (
        <Labels key={r} row={row} />
      ))}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-3 overflow-visible" width={size.width} height={size.height}>
        {layout.rows.flatMap(({ links }) => links).map((path) => (
          <path key={path} d={path} pathLength={1} markerEnd="url(#arrow-line)" className="arrow draw stroke-stage-line" />
        ))}
        {layout.rows.flatMap(({ edges }) => edges).map(({ path, tone, directed }) => (
          <path
            key={path}
            d={path}
            pathLength={1}
            markerEnd={directed ? `url(#arrow-${tone === "active" ? "trail" : tone === "done" ? "done" : "line"})` : undefined}
            className={`arrow draw transition-colors ${tone === "active" ? "stroke-active stroke-[4]" : tone === "done" ? "stroke-done stroke-[4]" : "stroke-stage-line"}`}
          />
        ))}
        <g key={stepKey}>
          {/* First a dark edge under all of them, which keeps them visible on top of blocks. */}
          {arrows.map((path) => (
            <path key={`edge ${path}`} d={path} pathLength={1} className="arrow draw stroke-stage stroke-[7]" />
          ))}
          {arrows.map((path) => (
            <path key={path} d={path} pathLength={1} markerEnd="url(#arrow-trail)" className="arrow draw stroke-active stroke-3" />
          ))}
          {flights.map((path) => (
            <path key={path} d={path} pathLength={1} markerEnd="url(#arrow-trail)" className="arrow draw trail stroke-active" />
          ))}
          {bubble && layout.bubble.arrows.map((path, i) => (
            <path key={i} d={path} pathLength={1} markerEnd="url(#arrow-ink)" className="arrow draw draw-late stroke-stage-ink" />
          ))}
        </g>
      </svg>
      {bubble && (
        <div aria-hidden="true" className={`${glide} z-4 flex items-end justify-center`} style={{ ...at(layout.bubble), width: layout.bubble.width, height: layout.bubble.height }}>
          <p key={bubble} className="pop rounded-2xl bg-stage-ink px-4 py-2 text-center text-lg leading-tight font-bold text-balance text-stage tabular-nums">
            {bubble}
          </p>
        </div>
      )}
    </div>
  );
}

function shapeOf(look: Row["look"]) {
  if (look === "bars") return "piece bar";
  if (look === "pegs") return "piece rounded-full!";
  if (look === "nodes") return "piece rounded-2xl!";
  if (look === "graph") return "piece rounded-full!";
  return "piece";
}

function textSize(cell: Row["cells"][number], { width }: Box) {
  const room = width / Math.max(1, String(cell).length);
  return room > 17 ? "text-xl" : room > 11 ? "text-base" : "text-xs";
}

const placed = (box: Box): CSSProperties => ({ ...at(box), width: box.width, height: box.height });
const stretch = "absolute top-0 left-0 motion-safe:transition-[transform,width,height,opacity] motion-safe:duration-[calc(600ms*var(--pace,1))] motion-safe:ease-spring";

// What lies behind the blocks: frames, tubes, pegs and empty places.
function Backdrop({ row }: { row: RowLayout }) {
  const { slots, frame, tube, base, area, water } = row;
  return (
    <>
      {slots.map((box) => (
        <div key={`${box.x} ${box.y}`} className="absolute top-0 left-0 rounded-lg border-2 border-dashed border-stage-line/50" style={placed(box)} />
      ))}
      {tube && <div className="absolute top-0 left-0 rounded-l-2xl border-3 border-r-0 border-stage-line" style={placed(tube)} />}
      {base && (
        <>
          <div className="absolute top-0 left-0 rounded-full bg-stage-line" style={placed(base)} />
          <div className="absolute top-0 left-0 rounded-t-full bg-stage-line" style={placed({ x: base.x + base.width / 2 - 3, y: base.y - 130, width: 6, height: 130 })} />
        </>
      )}
      {frame && <div className={`${stretch} rounded-xl border-2 border-pointer bg-pointer/10`} style={placed(frame)} />}
      {area && <div className={`${stretch} z-2 rounded-md border-2 border-water bg-water/35`} style={placed(area)} />}
      {water.map((box, i) => box && <div key={i} className="fill-up absolute top-0 left-0 z-2 rounded-t-md bg-water/80" style={{ left: box.x, top: box.y, width: box.width, height: box.height }} />)}
    </>
  );
}

function Labels({ row }: { row: RowLayout }) {
  const { title, indexes, pointers, edges, badges, names } = row;
  return (
    <div aria-hidden="true">
      {title && (
        <p className={`absolute top-0 left-0 font-medium whitespace-nowrap text-stage-muted ${title.centred ? "-ml-[50%] w-full text-center" : ""}`} style={at(title)}>
          {title.text}
        </p>
      )}
      {indexes.map(({ x, y }, i) => (
        <span key={i} className="absolute top-0 left-0 -ml-4 w-8 text-center text-xs text-stage-muted tabular-nums" style={at({ x, y })}>
          {i}
        </span>
      ))}
      {names.map(({ text, x, y, isActive }, i) => (
        <span key={i} className={`absolute top-0 left-0 font-bold whitespace-nowrap tabular-nums transition-colors ${isActive ? "text-active" : "text-stage-muted"}`} style={at({ x, y })}>
          <span className="absolute -translate-x-1/2 text-sm leading-5">{text}</span>
        </span>
      ))}
      {edges.map(({ path, label, tone, x, y }) => label !== undefined && (
        <span key={path} className="absolute top-0 left-0 z-4" style={at({ x, y })}>
          <span className={`absolute -translate-1/2 rounded-md bg-stage px-1 text-sm leading-5 font-bold tabular-nums ${tone === "active" ? "text-active" : tone === "done" ? "text-done" : "text-stage-ink"}`}>
            {label}
          </span>
        </span>
      ))}
      {badges.map(({ text, x, y }, i) => (
        <span key={i} className={`${glide} z-4`} style={at({ x, y })}>
          <span key={text} className="pop absolute min-w-5.5 -translate-x-1/2 rounded-full bg-pointer px-1.5 text-center text-xs leading-5.5 font-bold whitespace-nowrap text-stage tabular-nums">
            {text}
          </span>
        </span>
      ))}
      {pointers.map(({ name, x, y, stem }) => (
        // The line of a lower name passes behind the names above it.
        <div key={name} className={glide} style={{ ...at({ x, y }), zIndex: Math.max(1, 4 - Math.round(stem / 20)) }}>
          <span className="absolute left-0 w-0.5 -translate-x-1/2 bg-pointer" style={{ bottom: 0, height: stem - 4 }} />
          <span className="absolute left-0 size-2.5 -translate-x-1/2 rotate-45 border-t-3 border-l-3 border-pointer" style={{ bottom: stem - 14 }} />
          <span className="absolute left-0 -translate-x-1/2 rounded-full bg-pointer px-2 text-sm leading-5.5 font-semibold whitespace-nowrap text-stage">
            {name}
          </span>
        </div>
      ))}
    </div>
  );
}
