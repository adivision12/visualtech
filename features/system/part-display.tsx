import type { ReactNode } from "react";
import { PartIcon } from "./part-icon";
import { textOf, type PartState } from "./system";

const SLOTS = 5;
const TABLE_ROWS = 8;

// The small screen in a part. New content waits for the message that brings it (--late).
export function PartDisplay({ state, label, height }: { state?: PartState; label: string; height: number }) {
  return (
    <div className="w-full shrink-0 overflow-clip rounded-xl bg-stage-deep p-1 text-stage-ink" style={{ height }}>
      {state && content(state, label)}
    </div>
  );
}

function content(state: PartState, label: string): ReactNode {
  if ("load" in state) return <Load value={state.load} />;
  if ("queue" in state) return <Queue items={state.queue} />;
  if ("rows" in state) {
    if (state.rows.length === 0) {
      return <p className="flex h-5 items-center justify-center rounded-md border border-dashed border-stage-line text-[0.6875rem] font-medium text-stage-muted">empty</p>;
    }
    return (
      <ul className="space-y-px">
        {state.rows.map((entry) => {
          const isOld = typeof entry !== "string";
          return (
            <li key={`${textOf(entry)} ${isOld}`} className={`arrive flex h-5 items-center justify-center rounded-md px-0.5 text-[0.6875rem] font-semibold whitespace-nowrap sm:text-sm ${isOld ? "bg-fail/25 text-fail line-through" : "bg-stage text-stage-ink"}`}>
              {textOf(entry)}
            </li>
          );
        })}
      </ul>
    );
  }
  if ("table" in state) {
    return (
      <div className="grid h-full gap-0.5">
        {Array.from({ length: TABLE_ROWS }, (_, i) => {
          const order = state.table.indexOf(i);
          return (
            <div key={i} className="relative rounded-xs bg-stage-line/45">
              {order >= 0 && <div key={state.table.length} className="read absolute inset-0 rounded-xs bg-active" style={{ "--order": order } as React.CSSProperties} />}
            </div>
          );
        })}
      </div>
    );
  }
  if ("tokens" in state) {
    return (
      <div className="flex h-full items-center justify-center gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="size-4.5 rounded-full border-2 border-dashed border-stage-line sm:size-6">
            <div className={`token -m-0.5 size-4.5 rounded-full border-3 border-[#c47f06] bg-active sm:size-6 ${i < state.tokens ? "" : "scale-0"}`} />
          </div>
        ))}
      </div>
    );
  }
  if ("count" in state) {
    return (
      <div className="flex h-full items-center justify-center gap-x-px">
        {Array.from({ length: state.count }, (_, i) => (
          <span key={i} className="arrive text-active *:size-3! sm:*:size-3.5! lg:*:size-5!">
            <PartIcon label={label} />
          </span>
        ))}
      </div>
    );
  }
  return <Switch position={state.switch} />;
}

function Load({ value }: { value: number }) {
  const colour = value > 1 ? "bg-fail" : value > 0.7 ? "bg-active" : "bg-done";
  return (
    <div className="flex h-full flex-col justify-center gap-1 px-0.5">
      <div className="h-2.5 overflow-clip rounded-full bg-stage-line/50">
        <div className={`meter size-full origin-left ${colour}`} style={{ scale: `${Math.min(1, value)} 1` }} />
      </div>
      <p className="text-center text-[0.6875rem] leading-3 font-semibold whitespace-nowrap sm:text-xs">
        {value > 1 ? "Too much" : `${Math.round(value * 100)}% busy`}
      </p>
    </div>
  );
}

// Jobs join on the left and leave on the right.
function Queue({ items }: { items: string[] }) {
  // The number of those that do not fit takes two places.
  const isLong = items.length > SLOTS;
  const shown = isLong ? items.slice(0, SLOTS - 2) : items;
  // On a narrow part, a long queue shows only its next job and how many wait behind it.
  const next = isLong ? "@max-[5.5rem]:w-2/5! @max-[5.5rem]:translate-x-[150%]!" : "";
  const extra = isLong ? "@max-[5.5rem]:hidden" : "";
  const place = (i: number) => ({ width: `${100 / SLOTS}%`, translate: `${(SLOTS - 1 - i) * 100}%` });
  return (
    <div className="@container relative h-full">
      {Array.from({ length: SLOTS }, (_, i) => (
        <div key={i} className={`absolute h-full p-px ${extra}`} style={place(i)}>
          <div className="size-full rounded-sm border border-dashed border-stage-line/70" />
        </div>
      ))}
      {shown.map((item, i) => (
        <div key={item} className={`job absolute h-full p-px ${i === 0 ? next : extra}`} style={place(i)}>
          <div className={`arrive flex size-full items-center justify-center rounded-sm text-[0.6875rem] font-bold text-on-piece sm:text-sm ${i === 0 ? "bg-active" : "bg-idle"}`}>{item}</div>
        </div>
      ))}
      {isLong && (
        <div key={items.length} className="arrive absolute flex h-full w-2/5 items-center justify-center rounded-sm bg-stage-deep text-[0.6875rem] font-bold text-active sm:text-xs @max-[5.5rem]:w-3/5">
          <span className="@max-[5.5rem]:hidden">+{items.length - shown.length}</span>
          <span className="hidden @max-[5.5rem]:inline">+{items.length - 1}</span>
        </div>
      )}
    </div>
  );
}

const angles = { closed: 0, half: -14, open: -34 };

function Switch({ position }: { position: keyof typeof angles }) {
  const colour = { closed: "text-done", half: "text-active", open: "text-fail" }[position];
  return (
    <svg viewBox="0 0 64 28" className={`h-full w-full ${colour}`} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
      <path d="M2 20h14M48 20h14" />
      <path d="M17 20h30" className="lever" style={{ rotate: `${angles[position]}deg`, transformOrigin: "17px 20px" }} />
      <circle cx="17" cy="20" r="3" fill="currentColor" stroke="none" />
      <circle cx="47" cy="20" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}
