import type { CSSProperties } from "react";
import { boxHeight, CELL, createEngineLayout, createMemoryLayout, createPageLayout, createTimeLayout, rowMiddle, type AreaName, type Box } from "./layout.ts";
import type { JsStep, MemoryBox, PageBox } from "./step.ts";

export type JsPictureProps = { steps: JsStep[]; index: number; width: number };

const at = ({ x, y, width, height }: Box): CSSProperties => ({ transform: `translate(${x}px, ${y}px)`, width, height });
const glide = "absolute top-0 left-0 motion-safe:transition-transform motion-safe:duration-[calc(700ms*var(--pace,1))] motion-safe:ease-spring";
const code = "font-mono text-[0.8125rem] whitespace-nowrap sm:text-sm";

// Draws one step. It holds no state, so it works on the server as well.
export function JsPicture(props: JsPictureProps) {
  const step = props.steps[props.index];
  if (step.engine) return <EnginePicture {...props} />;
  if (step.time) return <TimePicture {...props} />;
  if (step.page) return <PagePicture {...props} />;
  return <MemoryPicture {...props} />;
}

export function pictureHeight(steps: JsStep[], width: number) {
  const [{ engine, time, page }] = steps;
  const create = engine ? createEngineLayout : time ? createTimeLayout : page ? createPageLayout : createMemoryLayout;
  return create(steps, width).height;
}

const middle = ({ x, y, width, height }: Box) => ({ x: x + width / 2, y: y + height / 2 });

// From the edge of one box to the edge of the other.
function path(from: Box, to: Box) {
  const [a, b] = [middle(from), middle(to)];
  const isLevel = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
  const side = Math.sign(isLevel ? b.x - a.x : b.y - a.y);
  const start = isLevel ? { x: a.x + (side * from.width) / 2, y: a.y } : { x: a.x, y: a.y + (side * from.height) / 2 };
  const end = isLevel ? { x: b.x - side * (to.width / 2 + 7), y: b.y } : { x: b.x, y: b.y - side * (to.height / 2 + 9) };
  const bend = isLevel ? { x: (end.x - start.x) * 0.5, y: 0 } : { x: 0, y: (end.y - start.y) * 0.5 };
  return `M${start.x} ${start.y} C${start.x + bend.x} ${start.y + bend.y} ${end.x - bend.x} ${end.y - bend.y} ${end.x} ${end.y}`;
}

// ---- Engine: calls move between the stack, the timer and the two queues

const areaTitles: Record<AreaName, string> = {
  stack: "Call stack",
  waiting: "Timer",
  promises: "Promise queue",
  tasks: "Task queue",
  console: "Console",
};
const engineAreas = ["stack", "waiting", "promises", "tasks"] as const;

function EnginePicture({ steps, index, width }: JsPictureProps) {
  const layout = createEngineLayout(steps, width);
  const hasPaused = steps.some(({ engine }) => engine!.waiting.some(({ badge }) => badge === "await" || badge === "paused"));
  const step = steps[index];
  const engine = step.engine!;
  const before = index > 0 ? steps[index - 1] : undefined;
  const places = layout.placesAt(step);
  const placesBefore = before ? layout.placesAt(before) : {};
  const areaOf = ({ engine }: JsStep, id: string) => engineAreas.find((name) => engine![name].some((item) => item.id === id));

  const items = engineAreas.flatMap((area) => engine[area].map((item) => ({ ...item, area })));
  const ids = new Set(items.map(({ id }) => id));
  const gone = before ? engineAreas.flatMap((area) => before.engine![area].filter(({ id }) => !ids.has(id))) : [];
  const moved = before ? items.filter(({ id, area }) => areaOf(before, id) && areaOf(before, id) !== area) : [];
  const print = step.prints.find(({ id }) => !before?.prints.some((other) => other.id === id));
  const isEmpty = engine.stack.length === 0;
  const isChoosing = isEmpty && engine.promises.length + engine.tasks.length > 0;
  const activeArea = step.active && areaOf(step, step.active);

  return (
    <div role="img" aria-label={describeEngine(step)} className="relative" style={{ width, height: layout.height }}>
      {layout.shown.map((name) => (
        <Area
          key={name}
          name={name}
          title={name === "waiting" && hasPaused ? "Waiting" : undefined}
          box={layout.areas[name]}
          isActive={name === activeArea || (isChoosing && engine[name].length > 0)}
        />
      ))}
      <Area name="console" box={layout.areas.console} />
      {isEmpty && (
        <div aria-hidden="true" className="absolute top-0 left-0 flex items-end justify-center gap-2 pb-3 text-sm font-semibold text-stage-muted" style={at(layout.areas.stack)}>
          {isChoosing && <Loop key={index} />}
          {isChoosing ? "Event loop" : "Empty"}
        </div>
      )}
      {gone.map(({ id, label }) => (
        <div key={`gone ${id} ${index}`} aria-hidden="true" className="absolute top-0 left-0 motion-reduce:hidden" style={at(placesBefore[id])}>
          <div className={`piece piece-idle leave ${code}`}>{label}</div>
        </div>
      ))}
      {/* In id order, so React keeps each element and CSS can move it. */}
      {items
        .toSorted((a, b) => a.id.localeCompare(b.id))
        .map(({ id, label, area, ...item }) => (
          <div key={id} className={`${glide} ${id === step.active ? "z-2" : "z-1"}`} style={at(places[id])}>
            <div className="arrive size-full">
              <div className={`piece ${code} ${id === step.active ? "piece-active" : id === "main" ? "piece-out" : "piece-idle"}`}>{label}</div>
            </div>
            {area === "waiting" && "badge" in item && (
              <span className="arrive absolute -top-2.5 -right-3 rounded-full bg-pointer px-1.5 text-xs leading-5 font-bold whitespace-nowrap text-stage">
                {item.badge}
              </span>
            )}
          </div>
        ))}
      <Prints step={step} places={places} newest={print?.id} from={print?.from ? places[print.from] : undefined} stepKey={index} />
      <svg key={index} aria-hidden="true" className="pointer-events-none absolute inset-0 z-3 overflow-visible" width={width} height={layout.height}>
        {moved.map(({ id }) => (
          <path key={id} d={path(placesBefore[id], places[id])} pathLength={1} markerEnd="url(#arrow-trail)" className="arrow draw trail stroke-active" />
        ))}
        {print?.from && places[print.from] && (
          <path d={path(places[print.from], places[print.id])} pathLength={1} markerEnd="url(#arrow-done)" className="arrow draw trail stroke-done" />
        )}
      </svg>
    </div>
  );
}

function Area({ name, title = areaTitles[name], box, isActive = false }: { name: AreaName; title?: string; box: Box; isActive?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-0 left-0 rounded-2xl border-2 px-3 pt-1 transition-colors ${
        name === "console" ? "border-transparent bg-stage-deep" : isActive ? "border-active bg-active/10" : "border-stage-line/50 bg-stage-deep/45"
      }`}
      style={at(box)}
    >
      <p className={`text-[0.8125rem] leading-6 font-semibold whitespace-nowrap sm:text-sm ${isActive ? "text-active" : "text-stage-muted"}`}>{title}</p>
    </div>
  );
}

function Loop() {
  return (
    <svg viewBox="0 0 24 24" className="work size-5 fill-none stroke-active" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5" />
    </svg>
  );
}

type PrintsProps = { step: JsStep; places: Record<string, Box>; newest?: string; from?: Box; stepKey: number };

// What the program has printed. A new line flies in from the call that made it.
function Prints({ step, places, newest, from, stepKey }: PrintsProps) {
  return step.prints.map(({ id, text, isError }) => {
    const box = places[id];
    const isNew = id === newest;
    return (
      <div key={id} aria-hidden="true" className="absolute top-0 left-0 z-1" style={at(box)}>
        <div
          key={isNew ? stepKey : "still"}
          className={`size-full ${isNew ? (from ? "fly" : "pop") : ""}`}
          style={from && isNew ? ({ "--fly-x": `${from.x - box.x}px`, "--fly-y": `${from.y - box.y}px` } as CSSProperties) : undefined}
        >
          <div className={`piece ${isError ? "piece-hot" : "piece-done"} ${code}`}>{text}</div>
        </div>
      </div>
    );
  });
}

function describeEngine({ engine, prints }: JsStep) {
  const parts = engineAreas.map((name) => `${areaTitles[name]}: ${engine![name].map(({ label }) => label).join(", ") || "empty"}.`);
  return [...parts, describePrints(prints)].join(" ");
}
const describePrints = (prints: JsStep["prints"]) => `Console: ${prints.map(({ text }) => text).join(", ") || "empty"}.`;

// ---- Memory: names on the left, objects and functions on the right, arrows between them

const arrowLooks = {
  name: { stroke: "stroke-pointer", head: "pointer" },
  home: { stroke: "stroke-done", head: "done" },
  this: { stroke: "stroke-active stroke-[3.5]", head: "trail" },
};

function MemoryPicture({ steps, index, width }: JsPictureProps) {
  const layout = createMemoryLayout(steps, width);
  const step = steps[index];
  const boxes = step.boxes!;
  const before = index > 0 ? steps[index - 1] : undefined;
  const gone = before?.boxes?.filter(({ id }) => !boxes.some((box) => box.id === id)) ?? [];
  const newest = step.prints.find(({ id }) => !before?.prints.some((other) => other.id === id))?.id;

  return (
    <div role="img" aria-label={describeMemory(step)} className="relative" style={{ width, height: layout.height }}>
      {gone.map((box) => (
        <div key={`gone ${box.id} ${index}`} aria-hidden="true" className="absolute top-0 left-0 motion-reduce:hidden" style={at(layout.places[box.id])}>
          <div className="leave size-full">
            <BoxCard box={box} isTight={width < 300} />
          </div>
        </div>
      ))}
      {boxes
        .toSorted((a, b) => a.id.localeCompare(b.id))
        .map((box) => (
          <div key={box.id} aria-hidden="true" className="absolute top-0 left-0 motion-safe:transition-[height]" style={{ ...at(layout.places[box.id]), height: boxHeight(box) }}>
            <div className="arrive size-full">
              <BoxCard box={box} isTight={width < 300} touched={step.touched?.[0] === box.id ? step.touched[1] : undefined} stepKey={index} />
            </div>
          </div>
        ))}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-3 overflow-visible" width={width} height={layout.height}>
        {layout.arrowsAt(boxes).map(({ id, path, kind }) => (
          <path key={id} d={path} pathLength={1} markerEnd={`url(#arrow-${arrowLooks[kind].head})`} className={`arrow draw ${arrowLooks[kind].stroke}`} />
        ))}
      </svg>
      <Area name="console" box={layout.console.area} />
      <Prints step={step} places={layout.console.places} newest={newest} stepKey={index} />
    </div>
  );
}

function BoxCard({ box: { kind, title, rows, cells, look }, isTight, touched, stepKey }: { box: MemoryBox; isTight: boolean; touched?: string; stepKey?: number }) {
  const isNames = kind === "names";
  const style = isNames
    ? `border-2 bg-stage-deep ${look === "active" ? "border-active" : look === "kept" ? "border-done" : "border-stage-line"}`
    : look === "active"
      ? "piece-active shadow-[0_4px_0_var(--edge)]"
      : "piece-idle shadow-[0_4px_0_var(--edge)]";
  return (
    <div className={`relative size-full rounded-xl transition-colors ${style}`}>
      <p className={`absolute top-1 left-2 leading-6 ${isNames ? (look === "active" ? "text-active" : look === "kept" ? "text-done" : "text-stage-muted") : ""} ${kind === "object" || title === "program" ? "text-xs font-semibold sm:text-sm" : `${code} ${title.length > 12 ? "text-[0.6875rem]!" : "text-xs!"} font-bold sm:text-sm!`}`}>
        {title}
      </p>
      {cells && (
        <div className="absolute right-2 left-2 flex gap-1" style={{ top: 28, height: CELL }}>
          {cells.map((text, i) => (
            <span
              key={`${i} ${touched === String(i) ? stepKey : "still"}`}
              className={`flex h-full max-w-9 min-w-0 flex-1 items-center justify-center rounded-md border-2 font-bold ${code} ${touched === String(i) ? "pop border-transparent bg-active text-on-piece" : "border-current/25"}`}
            >
              {text}
            </span>
          ))}
          {cells.length === 0 && <span className="text-sm leading-7 opacity-70">empty</span>}
        </div>
      )}
      {rows.map(([name, value], i) => (
        <div key={name} className={`absolute right-1 left-1 flex h-6 items-center justify-between rounded-md ${isTight ? "px-0.5 text-[0.6875rem]! tracking-tighter" : "px-1.5 text-xs! sm:text-sm!"} ${code} ${name === "this" ? "font-bold text-active" : ""}`} style={{ top: rowMiddle(i) - (isNames ? 14 : 12) }}>
          <span className="min-w-0 truncate">{name}</span>
          {"text" in value ? (
            <span key={name === touched ? stepKey : "still"} className={`rounded font-bold ${isTight ? "px-0.5" : "px-1"} ${name === touched ? "pop bg-active text-on-piece" : ""}`}>
              {value.text}
            </span>
          ) : (
            <span className={`size-2 rounded-full ${name === "this" ? "bg-active" : isNames ? "bg-pointer" : "bg-[#4a86b8]"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function describeMemory({ boxes = [], prints }: JsStep) {
  const titleOf = (id: string) => boxes.find((box) => box.id === id)?.title;
  const parts = boxes.map(({ title, rows, cells, home }) => {
    if (cells) return `${title}: ${cells.join(", ") || "empty"}.`;
    const names = rows.map(([name, value]) => ("to" in value ? `${name} points to ${titleOf(value.to)}` : `${name} is ${value.text}`));
    return `${title}${names.length ? `: ${names.join(", ")}` : ""}${home ? `, remembers ${titleOf(home)}` : ""}.`;
  });
  return [...parts, describePrints(prints)].join(" ");
}

// ---- Time: events on top, one bar for each timer, and a line for now

const barLooks = { running: "bg-active", done: "bg-done", failed: "bg-fail", stopped: "bg-stage-line" };

function TimePicture({ steps, index, width }: JsPictureProps) {
  const layout = createTimeLayout(steps, width);
  const step = steps[index];
  const { now, events, timers } = step.time!;
  const before = index > 0 ? steps[index - 1] : undefined;
  const newest = step.prints.find(({ id }) => !before?.prints.some((other) => other.id === id));
  const x = layout.xOf(now);
  const move = "motion-safe:transition-[width,transform] motion-safe:duration-[calc(600ms*var(--pace,1))]";

  return (
    <div role="img" aria-label={describeTime(step)} className="relative" style={{ width, height: layout.height }}>
      <div aria-hidden="true" className="absolute h-0.5 rounded bg-stage-line" style={{ left: 0, right: 0, top: layout.axis }} />
      {layout.ticks.map((time) => (
        <div key={time} aria-hidden="true" className="absolute w-px bg-stage-line/40" style={{ left: layout.xOf(time), top: layout.axis, height: layout.bottom - layout.axis }}>
          <span className="absolute top-1 left-1 text-xs font-medium whitespace-nowrap text-stage-muted">{time}</span>
        </div>
      ))}
      {timers.map(({ id, label, from, to, end }) => {
        const { y, label: place } = layout.bars[id];
        const full = layout.xOf(to) - layout.xOf(from);
        const filled = layout.xOf(Math.min(now, to)) - layout.xOf(from);
        return (
          <div key={id} aria-hidden="true" className="arrive">
            <p className={`absolute top-0 left-0 font-mono text-xs leading-[18px] font-bold whitespace-nowrap sm:text-sm sm:leading-[18px] ${end === "stopped" ? "text-stage-muted line-through" : id === step.active ? "text-active" : "text-stage-ink"}`} style={at(place)}>
              {label}
            </p>
            <div className={`absolute h-3.5 rounded-full border-2 ${end === "stopped" ? "border-dashed border-stage-line" : end === "done" ? "border-done" : end === "failed" ? "border-fail" : "border-active"} ${move}`} style={{ left: layout.xOf(from), top: y, width: Math.max(14, full) }}>
              <div className={`h-full rounded-full ${barLooks[end]} ${move}`} style={{ width: filled }} />
            </div>
            {end !== "running" && (
              <span className={`pop absolute flex size-5 items-center justify-center rounded-full text-xs font-bold text-on-piece ${end === "done" ? "bg-done" : "bg-fail"}`} style={{ left: layout.xOf(to) - 8, top: y - 3 }}>
                {end === "done" ? "✓" : "✕"}
              </span>
            )}
          </div>
        );
      })}
      {events.map(({ id, label }) => (
        <div key={id} aria-hidden="true" className="absolute top-0 left-0" style={at(layout.events[id])}>
          <div className={`pop flex size-full items-center justify-center rounded-md font-mono text-xs font-bold sm:text-sm ${id === step.active ? "bg-active text-on-piece" : "bg-pointer text-stage"}`}>{label}</div>
        </div>
      ))}
      <div aria-hidden="true" className={`absolute top-0 left-0 z-2 w-0.5 rounded bg-stage-ink ${move}`} style={{ transform: `translate(${x}px, ${layout.axis - 6}px)`, height: layout.bottom - layout.axis + 6 }}>
        <span className="absolute -top-1 -left-[5px] size-3 rounded-full bg-stage-ink" />
      </div>
      <Area name="console" box={layout.console.area} />
      <Prints step={step} places={layout.console.places} newest={newest?.id} from={newest ? { x, y: layout.bottom - 30, width: 0, height: 0 } : undefined} stepKey={index} />
    </div>
  );
}

function describeTime({ time, prints }: JsStep) {
  const { now, events, timers } = time!;
  const bars = timers.map(({ label, from, to, end }) => `${label}: from ${from} to ${to} ms, ${end}.`);
  return [`Time: ${now} ms.`, `Events: ${events.map(({ label, at }) => `${label} at ${at} ms`).join(", ") || "none"}.`, ...bars, describePrints(prints)].join(" ");
}

// ---- Page: elements inside each other, and a click that moves up

const flat = (box: PageBox, parent?: PageBox): { box: PageBox; parent?: PageBox }[] => [{ box, parent }, ...box.children.flatMap((child) => flat(child, box))];

function PagePicture({ steps, index, width }: JsPictureProps) {
  const layout = createPageLayout(steps, width);
  const step = steps[index];
  const before = index > 0 ? steps[index - 1] : undefined;
  const all = flat(step.page!);
  const activeIn = (some?: JsStep) => (some ? flat(some.page!).find(({ box }) => box.look === "active")?.box.id : undefined);
  const active = activeIn(step);
  const last = activeIn(before);
  const newest = step.prints.find(({ id }) => !before?.prints.some((other) => other.id === id))?.id;
  const spot = (id: string) => ({ x: layout.places[id].x + layout.places[id].width - 42, y: layout.places[id].y + 15 });

  return (
    <div role="img" aria-label={describePage(step)} className="relative" style={{ width, height: layout.height }}>
      {all.map(({ box: { id, name, tag, text, listeners, look, children } }) => {
        const isLeaf = children.length === 0;
        const isNew = before && !flat(before.page!).some(({ box }) => box.id === id);
        const colors = look === "active" ? "border-active bg-active/20" : look === "passed" ? "border-done bg-stage-deep/60" : "border-stage-line bg-stage-deep/60";
        return (
          <div key={id} aria-hidden="true" className="absolute top-0 left-0" style={at(layout.places[id])}>
            <div className={`size-full rounded-xl border-2 transition-colors duration-300 ${colors} ${isNew ? "pop" : ""} ${id === step.active && look !== "active" ? "border-active!" : ""}`}>
              <div className={`flex items-center gap-2 px-2.5 ${isLeaf ? "h-full" : "h-7"}`}>
                {name && <span className="font-mono text-sm font-bold text-stage-ink">{name}</span>}
                <span className="font-mono text-xs text-stage-muted">{`<${tag}>`}</span>
                {text && <span key={text} className="pop truncate text-sm font-medium text-stage-muted">{text}</span>}
                {listeners > 0 && <span className="rounded-full bg-pointer px-2 text-xs leading-5 font-bold whitespace-nowrap text-stage">{listeners > 1 ? `listens ×${listeners}` : "listens"}</span>}
              </div>
            </div>
          </div>
        );
      })}
      {active && (
        <div aria-hidden="true" className={`${glide} z-3`} style={{ transform: `translate(${spot(active).x - 10}px, ${spot(active).y - 11}px)` }}>
          <span className="flex h-6 items-center rounded-full bg-active px-2 text-xs font-bold text-on-piece shadow-[0_3px_0_var(--edge)]">click</span>
        </div>
      )}
      <svg key={index} aria-hidden="true" className="pointer-events-none absolute inset-0 z-2 overflow-visible" width={width} height={layout.height}>
        {active && last && active !== last && (
          <path d={`M${spot(last).x - 14} ${spot(last).y} C${spot(last).x - 44} ${spot(last).y} ${spot(active).x - 48} ${spot(active).y} ${spot(active).x - 20} ${spot(active).y}`} pathLength={1} markerEnd="url(#arrow-trail)" className="arrow draw trail stroke-active" />
        )}
      </svg>
      <Area name="console" box={layout.console.area} />
      <Prints step={step} places={layout.console.places} newest={newest} from={newest && active ? layout.places[active] : undefined} stepKey={index} />
    </div>
  );
}

function describePage({ page, prints }: JsStep) {
  const parts = flat(page!).map(({ box: { tag, text, listeners, look }, parent }) => `${tag}${text ? ` ${text}` : ""}${parent ? ` inside ${parent.tag}` : ""}${listeners ? ", listens" : ""}${look === "active" ? ", the event is here" : ""}.`);
  return [...parts, describePrints(prints)].join(" ");
}
