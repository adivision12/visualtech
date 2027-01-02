import { createTimeLayout } from "../layout.ts";
import type { TimeConfig, TimeState } from "../panels.ts";
import type { ViewProps } from "./tree-view.tsx";

const move = "motion-safe:transition-[width,transform] motion-safe:duration-[calc(700ms*var(--pace,1))]";

// One row for each thing that takes time, and a line for now.
export function TimeView({ config, states, index, width }: ViewProps<TimeState> & { config: TimeConfig }) {
  const layout = createTimeLayout(config, states, width);
  const { now, bars, marks } = states[index];
  const { xOf } = layout;
  const hasNumbers = config.unit !== "steps"; // the lesson shows an order, and nothing was measured
  return (
    <div className="relative" style={{ width, height: layout.height }}>
      {layout.ticks.map((time) => (
        <div key={time} className="absolute w-px bg-stage-line/40" style={{ left: xOf(time), top: layout.top, height: layout.axis - layout.top + 6 }}>
          <span className={`absolute top-full text-xs font-medium whitespace-nowrap text-stage-muted ${time === 0 ? "left-0" : xOf(time) > width - 30 ? "right-0" : "-translate-x-1/2"}`}>
            {hasNumbers ? time : time === 0 ? "start" : time === layout.ticks.at(-1) ? "later" : ""}
          </span>
        </div>
      ))}
      <div className="absolute inset-x-0 h-0.5 rounded bg-stage-line" style={{ top: layout.axis }} />
      {config.lanes.map((name) => (
        <p key={name} className="absolute left-2 z-3 truncate rounded-sm bg-[color-mix(in_srgb,var(--color-stage-deep)_45%,var(--color-stage))] px-1 text-[0.8125rem] leading-5 font-semibold text-stage-ink sm:text-sm sm:leading-5" style={{ top: layout.lane(name), maxWidth: width - 8 }}>
          {name}
        </p>
      ))}
      {bars.map(([lane, from, to, text, look], i) => {
        const isOver = now >= to;
        const colour = look === "bad" ? "bg-fail" : look === "faded" ? "bg-stage-line/70" : isOver || look === "done" ? "bg-done" : "bg-active";
        const border = look === "bad" ? "border-fail" : look === "faded" ? "border-dashed border-stage-line" : isOver || look === "done" ? "border-done" : "border-active";
        return (
          <div key={i} className={`arrive absolute h-6 overflow-clip rounded-md border-2 transition-colors ${border}`} style={{ left: xOf(from), top: layout.lane(lane) + 21, width: xOf(to) - xOf(from) }}>
            <div className={`h-full ${colour} ${move}`} style={{ width: Math.max(0, xOf(Math.min(now, to)) - xOf(from)) }} />
            {text && (
              <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold whitespace-nowrap ${look !== "faded" && now >= (from + to) / 2 ? "text-on-piece" : "text-stage-ink"}`}>{text}</span>
            )}
          </div>
        );
      })}
      {marks.map(([time, text]) => (
        <div key={`${time} ${text}`} className="pop absolute top-0 z-1 w-0" style={{ left: xOf(time), height: layout.axis }}>
          <span className="absolute inset-y-0 w-0.5 bg-pointer/70" />
          <span className={`absolute top-0 rounded bg-pointer px-1.5 text-xs leading-5 font-bold whitespace-nowrap text-stage ${xOf(time) > width * 0.7 ? "right-0" : "left-0"}`}>{text}</span>
        </div>
      ))}
      <div className={`absolute top-0 left-0 z-2 w-0.5 rounded bg-stage-ink ${move}`} style={{ transform: `translate(${xOf(now)}px, ${layout.top}px)`, height: layout.axis - layout.top }}>
        <span className="absolute -bottom-1.5 -left-[5px] size-3 rounded-full bg-stage-ink" />
      </div>
    </div>
  );
}

export function describeTime({ unit = "ms" }: TimeConfig, { now, bars, marks }: TimeState) {
  const parts = bars.map(([lane, from, to, text]) => `${lane}${text ? `, ${text}` : ""}: from ${from} to ${to} ${unit}.`);
  return [`Time: ${now} ${unit}.`, ...parts, ...marks.map(([time, text]) => `${text} at ${time} ${unit}.`)].join(" ");
}
