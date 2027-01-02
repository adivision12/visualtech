import type { CSSProperties } from "react";
import { createTreeLayout, type Box } from "../layout.ts";
import type { Look, TreeNode, TreeState } from "../panels.ts";

export const looks: Record<Look, string> = {
  idle: "piece-idle",
  active: "piece-active",
  done: "piece-done",
  bad: "piece-hot",
  faded: "piece-out opacity-70",
};
export const code = "font-mono text-[0.8125rem] whitespace-nowrap sm:text-sm";
export const at = ({ x, y, width, height }: Box): CSSProperties => ({ transform: `translate(${x}px, ${y}px)`, width, height });

export type ViewProps<State> = { states: State[]; index: number; width: number };

// Components inside each other. Props move down the lines, and calls move up.
export function TreeView({ states, index, width }: ViewProps<TreeState>) {
  const { height, places, line } = createTreeLayout(states, width);
  const { nodes, looks: marks, send = [], notes = {} } = states[index];
  const before = states[index - 1]?.nodes ?? nodes;
  const gone = Object.entries(before).filter(([name]) => !nodes[name]);
  const isUsed = (name: string) => send.some(([from, to]) => (from === name && to === nodes[name].in) || (to === name && from === nodes[name].in));
  return (
    <div className="relative" style={{ width, height }}>
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={width} height={height}>
        {Object.entries(nodes).map(([name, node]) =>
          node.in && !isUsed(name) ? (
            <path key={name} d={line(node.in, name)} pathLength={1} markerEnd="url(#arrow-line)" className={`arrow stroke-stage-line ${before[name] ? "" : "draw"}`} />
          ) : null,
        )}
        {send.map(([from, to]) => (
          <path key={`${from} ${to} ${index}`} d={line(from, to)} markerEnd="url(#arrow-trail)" className="arrow flow stroke-active stroke-[3.5]" />
        ))}
      </svg>
      {gone.map(([name, node]) => (
        <div key={`gone ${name} ${index}`} className="absolute top-0 left-0 motion-reduce:hidden" style={at(places[name])}>
          <div className="leave size-full">
            <Node name={name} node={node} look="bad" />
          </div>
        </div>
      ))}
      {Object.entries(nodes).map(([name, node]) => (
        <div key={name} className="absolute top-0 left-0 z-1" style={at(places[name])}>
          <div className="arrive size-full">
            <Node name={name} node={node} look={marks[name] ?? "idle"} />
          </div>
          {notes[name] && (
            <span key={`${index}`} className="arrive absolute top-full left-1/2 z-2 -translate-x-1/2 -translate-y-1 rounded-md bg-stage-ink px-1.5 text-xs leading-5 font-semibold whitespace-nowrap text-stage">
              {notes[name]}
            </span>
          )}
        </div>
      ))}
      {send.map(([from, to, text], i) => (
        <div key={`${i} ${index}`} className="travel absolute top-0 left-0 z-3" style={{ offsetPath: `path("${line(from, to)}")`, offsetDistance: "100%", offsetRotate: "0deg", "--leave": "100ms" } as CSSProperties}>
          <Parcel>{text}</Parcel>
        </div>
      ))}
    </div>
  );
}

export function Parcel({ children }: { children: string }) {
  return <span className="block rounded-md border-2 border-active bg-stage-ink px-1.5 py-0.5 font-mono text-xs font-bold whitespace-nowrap text-stage shadow-md">{children}</span>;
}

function Node({ name, node: { label = name, tag, has = [] }, look }: { name: string; node: TreeNode; look: Look }) {
  return (
    <div className={`piece relative flex-col px-1 pb-0.5 ${looks[look]}`}>
      <span className={`flex h-7 shrink-0 items-center font-bold ${code}`}>{label}</span>
      {has.map((text, i) => (
        <span key={`${i} ${text}`} className="pop mb-px block w-full truncate rounded-sm bg-black/10 px-1.5 text-center font-mono text-xs leading-5">
          {text}
        </span>
      ))}
      {tag && <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full px-1.5 text-[0.6875rem] leading-4 font-bold whitespace-nowrap ${tag === "client" ? "bg-active text-on-piece" : "bg-pointer text-stage"}`}>{tag}</span>}
    </div>
  );
}

export function describeTree({ nodes, looks: marks, send = [], notes = {} }: TreeState) {
  const parts = Object.entries(nodes).map(([name, { label = name, in: parent, tag, has = [] }]) => {
    const facts = [tag, parent && `inside ${nodes[parent]?.label ?? parent}`, ...has, marks[name] === "active" && "active now", marks[name] === "bad" && "broken", notes[name]].filter(Boolean);
    return facts.length ? `${label}: ${facts.join(", ")}.` : `${label}.`;
  });
  return [...parts, ...send.map(([from, to, text]) => `"${text}" goes from ${from} to ${to}.`)].join(" ");
}
