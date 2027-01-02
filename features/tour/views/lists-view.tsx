import { createListsLayout, type Box } from "../layout.ts";
import { readItem, type ListsConfig, type ListsState } from "../panels.ts";
import { at, code, looks, type ViewProps } from "./tree-view.tsx";

const glide = "absolute top-0 left-0 motion-safe:transition-transform motion-safe:duration-[calc(700ms*var(--pace,1))] motion-safe:ease-spring";

// Named lists, such as a call stack and its queues. An item that changes its list moves there.
export function ListsView({ config, states, index, width, height }: ViewProps<ListsState> & { config: ListsConfig; height: number }) {
  const layout = createListsLayout(config, states, width, height);
  const { lists, on } = states[index];
  const font = layout.isTight ? "font-mono text-[0.6875rem] whitespace-nowrap" : code;
  const before = states[index - 1];
  const places = layout.placesAt(states[index]);
  const placesBefore = before ? layout.placesAt(before) : {};
  const listOf = (state: ListsState | undefined, id: string) => state && Object.keys(state.lists).find((name) => state.lists[name].some((item) => readItem(item).id === id));
  const items = Object.entries(lists).flatMap(([list, all]) => all.map((item) => ({ ...readItem(item), list })));
  const gone = Object.values(before?.lists ?? {}).flat().map(readItem).filter(({ id }) => !places[id]);
  const moved = items.filter(({ id, list }) => placesBefore[id] && listOf(before, id) !== list);
  return (
    <div className="relative" style={{ width, height: layout.height }}>
      {Object.entries(config.lists).map(([name, title]) => {
        const isOn = on.includes(name);
        if (config.later?.includes(name) && !isOn && states.slice(0, index + 1).every((state) => state.lists[name].length === 0)) return null;
        return (
          <div key={name} className={`${config.later?.includes(name) ? "arrive" : ""} absolute top-0 left-0 rounded-xl border-2 ${layout.isTight ? "px-1.5" : "px-2.5"} transition-colors ${isOn ? "border-active bg-active/10" : "border-stage-line/50 bg-stage-deep/45"}`} style={at(layout.areas[name])}>
            <p className={`truncate leading-6 font-semibold ${layout.isTight ? "text-xs leading-6" : "text-[0.8125rem] sm:text-sm sm:leading-6"} ${isOn ? "text-active" : "text-stage-muted"}`}>{title}</p>
            {lists[name].length === 0 && <p className="text-sm leading-7 text-stage-line">empty</p>}
          </div>
        );
      })}
      {gone.map(({ id, text }) => (
        <div key={`gone ${id} ${index}`} className="absolute top-0 left-0 motion-reduce:hidden" style={at(placesBefore[id])}>
          <div className={`piece piece-idle leave ${font}`}>{text}</div>
        </div>
      ))}
      {/* In id order, so React keeps each element and CSS can move it. */}
      {items
        .toSorted((a, b) => a.id.localeCompare(b.id))
        .map(({ id, text, look }) => (
          <div key={id} className={`${glide} ${look === "active" ? "z-2" : "z-1"}`} style={at(places[id])}>
            <div className="arrive size-full">
              <div key={text} className={`piece ${placesBefore[id] ? "pop" : ""} ${font} ${looks[look]}`}>{text}</div>
            </div>
          </div>
        ))}
      <svg key={index} className="pointer-events-none absolute inset-0 z-3 overflow-visible" width={width} height={layout.height}>
        {moved.map(({ id }) => (
          <path key={id} d={path(placesBefore[id], places[id])} pathLength={1} markerEnd="url(#arrow-trail)" className="arrow draw trail stroke-active" />
        ))}
      </svg>
    </div>
  );
}

const middle = ({ x, y, width, height }: Box) => ({ x: x + width / 2, y: y + height / 2 });

// From the edge of one box to the edge of the other.
export function path(from: Box, to: Box) {
  const [a, b] = [middle(from), middle(to)];
  const isLevel = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
  const side = Math.sign(isLevel ? b.x - a.x : b.y - a.y);
  const start = isLevel ? { x: a.x + (side * from.width) / 2, y: a.y } : { x: a.x, y: a.y + (side * from.height) / 2 };
  const end = isLevel ? { x: b.x - side * (to.width / 2 + 7), y: b.y } : { x: b.x, y: b.y - side * (to.height / 2 + 9) };
  const bend = isLevel ? { x: (end.x - start.x) / 2, y: 0 } : { x: 0, y: (end.y - start.y) / 2 };
  return `M${start.x} ${start.y} C${start.x + bend.x} ${start.y + bend.y} ${end.x - bend.x} ${end.y - bend.y} ${end.x} ${end.y}`;
}

export function describeLists({ lists }: ListsConfig, state: ListsState) {
  return Object.entries(lists).map(([name, title]) => `${title}: ${state.lists[name].map((item) => readItem(item).text).join(", ") || "empty"}.`).join(" ");
}
