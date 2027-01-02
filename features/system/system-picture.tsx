import type { CSSProperties } from "react";
import { createSystemLayout, departures, TRAVEL } from "./layout";
import { PartDisplay } from "./part-display";
import { PartIcon } from "./part-icon";
import { describeState, isSameLink, type SystemLesson, type SystemStep } from "./system";

export type SystemPictureProps = Pick<SystemLesson, "parts" | "links" | "ring"> & {
  width: number;
  displays?: Record<string, number>; // the height of each part's display
  step?: Partial<SystemStep>; // none for a still picture
  stepKey?: number; // sends the messages again on each step
};

const FEW = 4; // this many messages on one line are enough to show a rush

// Draws one moment of a system. It holds no state, so it works on the server too.
export function SystemPicture({ parts, links, ring, width, displays = {}, step = {}, stepKey }: SystemPictureProps) {
  const { send = [], state = {}, off = [], down = [], hot = [], big = [], cut, open = [], notes = {}, add = [], hidden = [], unlinked = [] } = step;
  const on = step.on ?? send.filter(([, , , fate]) => fate !== "lost").map(([, to]) => to).concat(add);
  const { height, isFlat, box, line, journey } = createSystemLayout({ parts, ring }, displays, width);
  const times = departures(send);
  const isDrawn = (link: [string, string]) =>
    !link.some((name) => hidden.includes(name)) && !unlinked.some((other) => isSameLink(link, other));
  const used = [...new Map(send.map(([from, to]) => [`${from} ${to}`, [from, to] as [string, string]])).values()];

  return (
    <div role="img" aria-label={describe({ parts, step })} className="relative" style={{ width, height }}>
      <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        {links.filter(isDrawn).map((link) => {
          const key = link.join(" ");
          if (isSameLink(link, cut)) return <path key={key} d={line(...link)} className="arrow stroke-fail [stroke-dasharray:3_9]" />;
          if (open.some((other) => isSameLink(link, other))) return <path key={key} d={line(...link)} className="arrow stroke-done stroke-[9]" />;
          return (
            !used.some((other) => isSameLink(link, other)) && (
              <path key={key} d={line(...link)} pathLength={1} markerEnd="url(#arrow-line)" className={`arrow stroke-stage-line ${link.some((name) => add.includes(name)) ? "draw" : ""}`} />
            )
          );
        })}
        {used.map((link) => (
          <path key={`${link.join(" ")} ${stepKey}`} d={line(...link)} markerEnd="url(#arrow-trail)" className="arrow flow stroke-active stroke-[3.5]" />
        ))}
      </svg>

      {Object.entries(parts).filter(([name]) => !hidden.includes(name)).map(([name, part]) => {
        const value = state[name];
        const isDown = down.includes(name);
        const isHot = hot.includes(name) || (value && "load" in value && value.load > 1);
        const look = isDown ? "piece-down" : isHot ? "piece-hot" : off.includes(name) ? "piece-out opacity-60" : on.includes(name) ? "piece-active" : "piece-idle";
        const arrival = Math.max(-1, ...send.map(([, to, , fate], i) => (to === name && fate !== "lost" ? times[i] : -1)));
        const isBusy = !isDown && !!value && "rows" in value && value.rows.length > 0;
        const late = arrival < 0 ? "0ms" : `${arrival + TRAVEL - 100}ms`;
        return (
          <div key={name} className={`absolute ${add.includes(name) ? "arrive" : ""}`} style={box(name)}>
            <div className={`machine relative size-full ${big.includes(name) ? "scale-112" : ""}`} style={{ "--late": late } as CSSProperties}>
              <div key={isDown ? "down" : isHot ? `hot ${stepKey}` : "well"} className={`piece late flex-col rounded-lg! p-1 ${look} ${isDown || isHot ? "shake" : ""}`}>
                <div className={`flex min-h-0 flex-1 items-center justify-center ${isFlat ? "gap-2 text-left" : "flex-col gap-1"}`}>
                  <PartIcon label={part.label} isBusy={isBusy} />
                  <span className={isFlat ? "text-sm leading-tight" : "text-xs sm:text-base sm:leading-tight"}>{part.label}</span>
                </div>
                {displays[name] && <PartDisplay state={value} label={part.label} height={displays[name]} />}
              </div>
              {isDown && <Cross className="arrive absolute -top-3 -right-3 z-2" />}
              {notes[name] && (
                <span key={notes[name]} className="arrive absolute top-full left-1/2 z-2 w-max max-w-[calc(100%+1.25rem)] -translate-x-1/2 -translate-y-1 rounded-lg bg-stage-ink px-2 py-0.5 text-center text-xs leading-4 font-semibold text-stage sm:text-sm">
                  {notes[name]}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {cut && <Cross className="absolute top-0 left-0 z-2" path={line(...cut)} />}
      {send.map(([from, to, text, fate], i) => {
        const isExtra = send.filter((other, j) => j < i && other[0] === from && other[1] === to).length >= FEW;
        const isLost = fate === "lost";
        return (
          !isExtra && (
            <div
              key={`${i} ${stepKey}`}
              aria-hidden="true"
              className={`absolute top-0 left-0 z-3 ${isLost ? "travel-lost" : "travel"}`}
              style={{ offsetPath: `path("${isLost ? line(from, to) : journey(from, to)}")`, offsetDistance: isLost ? "55%" : "100%", offsetRotate: "0deg", "--leave": `${times[i]}ms` } as CSSProperties}
            >
              {isLost ? <Cross /> : <Parcel text={text} isBad={fate === "bad"} />}
            </div>
          )
        );
      })}
    </div>
  );
}

function Parcel({ text, isBad }: { text?: string; isBad: boolean }) {
  if (text) {
    return (
      <span className={`block rounded-lg border-2 px-1.5 py-0.5 text-xs font-bold whitespace-nowrap shadow-md sm:text-sm ${isBad ? "border-fail bg-fail-deep text-stage-ink" : "border-active bg-stage-ink text-stage"}`}>
        {text}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 24 18" className="h-5 w-7 drop-shadow-md">
      <rect x="1" y="1" width="22" height="16" rx="3" className="fill-stage-ink stroke-active" strokeWidth="2" />
      <path d="M2 3l10 7 10-7" className="fill-none stroke-active" strokeWidth="2" />
    </svg>
  );
}

// Marks what is broken: a part, a link, or a message that never arrived.
function Cross({ className = "", path }: { className?: string; path?: string }) {
  const place = path && ({ offsetPath: `path("${path}")`, offsetDistance: "50%", offsetRotate: "0deg" } as CSSProperties);
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-6 ${className}`} style={place || undefined}>
      <circle cx="12" cy="12" r="11" className="fill-fail" />
      <path d="M8 8l8 8M16 8l-8 8" className="stroke-fail-deep" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// The same moment in words, for people who cannot see it.
function describe({ parts, step }: Required<Pick<SystemPictureProps, "parts" | "step">>) {
  const { send = [], state = {}, down = [], notes = {}, cut, hidden = [] } = step;
  const all = Object.entries(parts).filter(([name]) => !hidden.includes(name)).map(([name, { label }]) => {
    const facts = [down.includes(name) && "down", state[name] && describeState(state[name]), notes[name]].filter(Boolean);
    return facts.length ? `${label}: ${facts.join(", ")}` : label;
  });
  const messages = send.map(
    ([from, to, text, fate]) =>
      ` ${text ? `"${text}"` : "A message"} goes from ${parts[from].label} to ${parts[to].label}${fate === "lost" ? " and is lost" : ""}.`,
  );
  const broken = cut ? ` The link between ${parts[cut[0]].label} and ${parts[cut[1]].label} is cut.` : "";
  return `Diagram with ${all.join("; ")}.${broken}${messages.join("")}`;
}
