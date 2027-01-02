import type { CSSProperties } from "react";
import { SystemPicture } from "../system/system-picture.tsx";
import { createFlowLayout, createTourLayout, wrapPrint, type Box, type Place } from "./layout.ts";
import type { FilesState, FlowState, ListsState, PanelConfig, PanelState, ScreenState, TableState, TimeState, TreeState } from "./panels.ts";
import type { TourStep } from "./tour.ts";
import { describeFiles, FilesView } from "./views/files-view.tsx";
import { describeLists, ListsView } from "./views/lists-view.tsx";
import { describeScreen, ScreenView } from "./views/screen-view.tsx";
import { describeTable, TableView } from "./views/table-view.tsx";
import { describeTime, TimeView } from "./views/time-view.tsx";
import { at, code, describeTree, Parcel, TreeView } from "./views/tree-view.tsx";

export type TourPictureProps = { panels: Record<string, PanelConfig>; steps: TourStep[]; index: number; width: number; room?: number };

// Draws one step of a code tour. It holds no state, so it works on the server as well.
export function TourPicture({ panels, steps, index, width, room }: TourPictureProps) {
  const layout = createTourLayout(panels, steps, width, room);
  const step = steps[index];
  const before = steps[index - 1];
  const link = step.link;
  return (
    <div role="img" aria-label={describe(panels, step)} className="relative" style={{ width, height: layout.height }}>
      {Object.entries(panels).map(([name, config]) => {
        const { outer, inner, hasFrame } = layout.places[name];
        return (
          <div key={name} aria-hidden="true">
            {hasFrame && <div className="absolute top-0 left-0 rounded-xl border-2 border-stage-line/50 bg-stage-deep/45" style={at(outer)} />}
            {config.title && (
              <p className={`absolute top-0 left-0 truncate text-[0.8125rem] leading-6 font-semibold text-stage-muted sm:text-sm sm:leading-6 ${hasFrame ? "px-3 pt-1" : ""}`} style={{ ...at(outer), height: undefined }}>
                {config.title}
              </p>
            )}
            <div className="absolute top-0 left-0" style={at(inner)}>
              <Panel config={config} states={steps.map(({ panels }) => panels[name])} index={index} {...inner} step={step} />
            </div>
          </div>
        );
      })}
      {link && <Crossing key={index} from={layout.places[link[0]]} to={layout.places[link[1]]} places={Object.values(layout.places)} text={link[2]} size={{ width, height: layout.height }} />}
      {layout.console && (
        <div aria-hidden="true" className="absolute top-0 left-0 rounded-xl bg-stage-deep px-3 pt-0.5" style={at(layout.console)}>
          <p className="text-[0.8125rem] leading-6 font-semibold text-stage-muted sm:text-sm sm:leading-6">Console</p>
          {step.prints.map(({ id, text, isError }) => {
            const isNew = !before?.prints.some((print) => print.id === id);
            return (
              <div key={id} className="absolute top-0 left-0" style={at(layout.prints[id])}>
                <div className={`piece ${isNew ? "pop" : ""} ${isError ? "piece-hot" : "piece-done"} ${code}`}>
                  <span className="leading-4.5">
                    {wrapPrint(text, layout.console!.width).map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

type PanelProps = { config: PanelConfig; states: PanelState[]; index: number; width: number; height: number; step: TourStep };

function Panel({ config, states, step, height, ...rest }: PanelProps) {
  switch (config.kind) {
    case "tree":
      return <TreeView states={states as TreeState[]} {...rest} />;
    case "screen":
      return <ScreenView states={states as ScreenState[]} click={step.click} field={step.field} height={height} {...rest} />;
    case "lists":
      return <ListsView config={config} states={states as ListsState[]} height={height} {...rest} />;
    case "time":
      return <TimeView config={config} states={states as TimeState[]} {...rest} />;
    case "files":
      return <FilesView states={states as FilesState[]} {...rest} />;
    case "table":
      return <TableView states={states as TableState[]} {...rest} />;
    case "flow": {
      const { displays } = createFlowLayout(config, states, rest.width);
      return <SystemPicture {...config} width={rest.width} displays={displays} step={states[rest.index] as FlowState} stepKey={rest.index} />;
    }
  }
}

const middle = ({ x, y, width, height }: Box) => ({ x: x + width / 2, y: y + height / 2 });

// The line goes from edge to edge, so it does not cover what is inside. Past other panels it stays at the side.
function edgeToEdge({ outer: from }: Place, { outer: to, inner, hasFrame }: Place, others: Place[]) {
  const [a, b] = [middle(from), middle(to)];
  const isBeside = from.x + from.width <= to.x || to.x + to.width <= from.x;
  if (isBeside) {
    const side = Math.sign(b.x - a.x);
    const start = a.x + side * (from.width / 2 - 10);
    const end = b.x - side * (to.width / 2 - 3);
    return `M${start} ${a.y} C${start + side * 20} ${a.y} ${end - side * 20} ${b.y} ${end} ${b.y}`;
  }
  const isDown = b.y > a.y;
  const start = isDown ? from.y + from.height - 10 : from.y + 10;
  const end = isDown ? (hasFrame ? to.y + 5 : inner.y + 3) : to.y + to.height - 3;
  const isPast = others.some(({ outer: { x, y, width } }) => y > Math.min(a.y, b.y) && y < Math.max(a.y, b.y) && x < a.x && x + width > a.x);
  const x = isPast ? Math.min(from.x + from.width, to.x + to.width) - 12 : a.x;
  return `M${x} ${start} L${isPast ? x : b.x} ${end}`;
}

// Something that goes from one panel to another, such as a change that React writes to the page.
type CrossingProps = { from: Place; to: Place; places: Place[]; text: string; size: { width: number; height: number } };

function Crossing({ from, to, places, text, size }: CrossingProps) {
  const [a, b] = [middle(from.outer), middle(to.outer)];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-4">
      <svg className="absolute inset-0 overflow-visible" {...size}>
        <path d={edgeToEdge(from, to, places.filter((place) => place !== from && place !== to))} pathLength={1} markerEnd="url(#arrow-trail)" className="arrow draw trail stroke-active stroke-[3.5]" />
      </svg>
      <div className="travel absolute top-0 left-0" style={{ offsetPath: `path("M${a.x} ${a.y} L${b.x} ${b.y}")`, offsetDistance: "100%", offsetRotate: "0deg", "--leave": "200ms" } as CSSProperties}>
        <Parcel>{text}</Parcel>
      </div>
    </div>
  );
}

// The same moment in words, for people who cannot see it.
function describe(panels: Record<string, PanelConfig>, { panels: states, prints, link, click }: TourStep) {
  const parts = Object.entries(panels).map(([name, config]) => {
    const title = config.title ? `${config.title}. ` : "";
    return title + describePanel(config, states[name]);
  });
  if (click) parts.push(`The person clicks on ${click}.`);
  if (link) parts.push(`"${link[2]}" goes on to the next part.`);
  if (prints.length) parts.push(`Console: ${prints.map(({ text }) => text).join(", ")}.`);
  return parts.filter(Boolean).join(" ");
}

function describePanel(config: PanelConfig, state: PanelState) {
  switch (config.kind) {
    case "tree":
      return describeTree(state as TreeState);
    case "screen":
      return describeScreen(state as ScreenState);
    case "lists":
      return describeLists(config, state as ListsState);
    case "time":
      return describeTime(config, state as TimeState);
    case "files":
      return describeFiles(state as FilesState);
    case "table":
      return describeTable(state as TableState);
    case "flow":
      return ""; // the diagram says it itself
  }
}
