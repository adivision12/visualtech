import { createTableLayout, TABLE_ROW } from "../layout.ts";
import { readLook, type Look, type TableState } from "../panels.ts";
import type { ViewProps } from "./tree-view.tsx";

const rowLooks = { on: "bg-active/25 text-stage-ink", done: "bg-done/20 text-stage-ink", off: "text-stage-line", idle: "text-stage-ink" };
const cellLooks: Record<Look, string> = { idle: "", active: "pop bg-active text-on-piece", done: "pop bg-done text-on-piece", bad: "pop bg-fail text-on-piece", faded: "text-stage-line" };

// Rows and columns, such as a table of a database.
export function TableView({ states, index, width }: ViewProps<TableState>) {
  const { height, head, shares, isSmall } = createTableLayout(states, width);
  const { columns, rows, none, on, done, off } = states[index];
  const grid = { gridTemplateColumns: shares.map((share) => `${share}fr`).join(" ") };
  return (
    <div style={{ width, height }}>
      <div className="grid items-center border-b-2 border-stage-line" style={{ ...grid, height: head }}>
        {columns.map((name, i) => (
          <span key={i} className="truncate px-1.5 font-mono text-xs font-semibold text-stage-muted">{name}</span>
        ))}
      </div>
      {rows.map((row, i) => {
        const look = on.includes(i) ? "on" : done.includes(i) ? "done" : off.includes(i) ? "off" : "idle";
        return (
          <div key={`${i} ${row.join()}`} className={`arrive grid items-center rounded-md transition-colors ${rowLooks[look]}`} style={{ ...grid, height: TABLE_ROW }}>
            {row.map((cell, j) => {
              const { look, text } = readLook(cell);
              return (
                <span key={j} className="min-w-0 px-0.5">
                  <span className={`inline-block max-w-full truncate rounded px-1 align-middle font-mono leading-6 ${isSmall ? "text-xs" : "text-[0.8125rem]"} ${cellLooks[look]}`}>{text}</span>
                </span>
              );
            })}
          </div>
        );
      })}
      {none && <p className="px-1.5 text-sm leading-7 text-stage-line">no rows</p>}
    </div>
  );
}

export const describeTable = ({ columns, rows, none, on }: TableState) =>
  `Table with ${columns.join(", ")}: ${rows.map((row, i) => `${row.map((cell) => readLook(cell).text).join(", ")}${on.includes(i) ? " (used now)" : ""}`).join("; ") || (none ? "no rows" : "still empty")}.`;
