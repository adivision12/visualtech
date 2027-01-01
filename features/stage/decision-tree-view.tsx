import type { buildTree } from "./decision-tree.ts";

type DecisionTreeViewProps = {
  tree: NonNullable<ReturnType<typeof buildTree>>;
  step: number;
};

const ROW_REM = 3.6;
const NODE_REM = 2.25;

// Grows one branch at a time, as the algorithm explores it.
export function DecisionTreeView({ tree: { nodes, path, depth }, step }: DecisionTreeViewProps) {
  const current = path[step];
  const isOnPath = (key: string) => key === "" || key === current || current.startsWith(`${key},`);
  const visible = nodes.filter(({ firstStep }) => firstStep <= step);
  const height = depth * ROW_REM + NODE_REM + 0.5;

  return (
    <div
      role="img"
      aria-label={`Tree of choices so far. Now at ${current || "the start"}.`}
      className="relative mt-4"
      style={{ height: `${height}rem` }}
    >
      <svg aria-hidden="true" className="absolute inset-0 size-full">
        {visible.map(({ key, x, depth: level, parent }) => {
          if (parent === undefined) return null;
          const above = nodes.find((node) => node.key === parent)!;
          return (
            <line
              key={key}
              x1={`${above.x * 100}%`}
              y1={`${(level - 1) * ROW_REM + NODE_REM}rem`}
              x2={`${x * 100}%`}
              y2={`${level * ROW_REM}rem`}
              pathLength={1}
              className={`arrow draw transition-colors ${isOnPath(key) ? "stroke-active" : "stroke-stage-line"}`}
            />
          );
        })}
      </svg>
      {visible.map(({ key, label, x, depth: level }) => (
        <div
          key={key}
          className="absolute -translate-x-1/2"
          style={{ left: `${x * 100}%`, top: `${level * ROW_REM}rem`, height: `${NODE_REM}rem` }}
        >
          <div className={`pop piece rounded-full! ${key === "" ? "px-3" : "min-w-9"} ${key === current ? "piece-active" : isOnPath(key) ? "piece-idle" : "piece-out"}`}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
