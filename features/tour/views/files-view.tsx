import { createFilesLayout, FILE_ROW, fileRows } from "../layout.ts";
import type { FilesState } from "../panels.ts";
import type { ViewProps } from "./tree-view.tsx";

const folder = "M3 6h6l2 2.5h10V19H3z";
const sheet = "M6 3h8l4 4v14H6zM14 3v4h4";

// Folders and files, with what each one is for on the right.
export function FilesView({ states, index, width }: ViewProps<FilesState>) {
  const { height, rows, indent } = createFilesLayout(states, width);
  const { files, labels, on, bad } = states[index];
  const shown = fileRows(files).map(({ path }) => path);
  const before = fileRows(states[index - 1]?.files ?? files).map(({ path }) => path);
  const visible = rows.filter(({ path }) => shown.includes(path));
  return (
    <div className="relative" style={{ width, height }}>
      {visible.map(({ path, name, depth, isFolder }, i) => {
        const isOn = on.includes(path);
        const isBad = bad.includes(path);
        return (
          <div key={path} className="absolute top-0 left-0 w-full motion-safe:transition-transform motion-safe:duration-300" style={{ transform: `translateY(${i * FILE_ROW}px)`, height: FILE_ROW }}>
            <div className={`arrive flex h-full items-center gap-1.5 rounded-md pr-1 transition-colors ${isBad ? "bg-fail/25 text-fail" : isOn ? "bg-active/25 text-stage-ink" : before.includes(path) ? "text-stage-muted" : "text-done"}`} style={{ paddingLeft: depth * indent + 4 }}>
              <svg viewBox="0 0 24 24" className={`size-4 shrink-0 stroke-current stroke-2 ${isFolder ? "fill-current/30" : "fill-none"}`} strokeLinejoin="round">
                <path d={isFolder ? folder : sheet} />
              </svg>
              <span className={`font-mono text-[0.8125rem] whitespace-nowrap ${isOn ? "font-bold" : "font-medium"}`}>{name}</span>
              {labels[path] && (
                <span key={labels[path]} className={`pop ml-auto rounded px-1.5 text-xs leading-5 font-semibold whitespace-nowrap ${isOn ? "bg-active text-on-piece" : "bg-stage-ink/10 text-stage-ink"}`}>{labels[path]}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const describeFiles = ({ files, labels, on }: FilesState) =>
  `Files: ${files.map((file) => `${file}${labels[file] ? `, ${labels[file]}` : ""}${on.includes(file) ? ", used now" : ""}`).join("; ")}.`;
