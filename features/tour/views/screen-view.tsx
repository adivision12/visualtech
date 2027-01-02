import { createScreenLayout, SCREEN_GAP } from "../layout.ts";
import { readLine, type ScreenState } from "../panels.ts";
import type { ViewProps } from "./tree-view.tsx";

type ScreenViewProps = ViewProps<ScreenState> & { height: number; click?: string; field?: string };

// A small browser window with the page as the person sees it.
export function ScreenView({ states, index, width, height, click, field }: ScreenViewProps) {
  const { top, heightOfLine } = createScreenLayout(states);
  const { url, lines } = states[index];
  const before = states[index - 1]?.lines.flat() ?? lines.flat();
  return (
    <div className="flex flex-col overflow-clip rounded-lg bg-[#f7f9fd] text-[#0c1526]" style={{ width, height }}>
      {top > 0 && (
        <p className="flex shrink-0 items-center border-b border-[#d5dcea] bg-[#e6ebf5] px-3 font-mono text-xs text-[#44516b]" style={{ height: top }}>
          <span className="truncate">{url}</span>
        </p>
      )}
      <div className="flex flex-col p-3" style={{ gap: SCREEN_GAP }}>
        {lines.length === 0 && <p className="text-sm leading-7 text-[#6b7891]">Nothing on the page yet</p>}
        {lines.map((line, i) => (
          <div key={i} className="flex items-center gap-2" style={{ height: heightOfLine(line) }}>
            {[line].flat().map((text, j) => (
              <Thing key={`${j} ${text}`} line={text} isNew={!before.includes(text)} isClicked={click !== undefined && readLine(text).text === click} isTyped={field !== undefined && readLine(text).kind === "input" && text.includes(field)} stepKey={index} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

type ThingProps = { line: string; isNew: boolean; isClicked: boolean; isTyped: boolean; stepKey: number };

function Thing({ line, isNew, isClicked, isTyped, stepKey }: ThingProps) {
  const { kind, text, isOn } = readLine(line);
  const fresh = isNew ? "pop rounded bg-[#d5f0e5] shadow-[0_0_0_3px_#d5f0e5]" : "";
  const pointer = isClicked && <Pointer key={stepKey} />;
  switch (kind) {
    case "title":
      return <span className={`truncate text-lg leading-7 font-semibold ${fresh}`}>{text}</span>;
    case "button":
      return (
        <span className={`relative flex h-full items-center rounded-md px-3 text-sm font-semibold whitespace-nowrap text-white ${isClicked ? "bg-[#1a3fb4]" : "bg-[#2450d8]"} ${isNew ? "pop" : ""}`}>
          {text}
          {pointer}
        </span>
      );
    case "input":
      return (
        <span className={`relative flex h-full min-w-0 flex-1 items-center rounded-md border-2 bg-white px-2.5 text-sm ${isTyped ? "border-[#2450d8]" : "border-[#b6c1d6]"}`}>
          <span className={`truncate ${isNew ? "pop" : ""}`}>{text}</span>
          {isTyped && <span className="ml-0.5 h-4 w-0.5 bg-[#2450d8]" />}
        </span>
      );
    case "check":
      return (
        <span className={`relative flex items-center gap-2 text-[0.9375rem] whitespace-nowrap ${fresh}`}>
          <span className={`flex size-4.5 items-center justify-center rounded border-2 text-xs font-bold text-white ${isOn ? "border-[#2450d8] bg-[#2450d8]" : "border-[#8794ad] bg-white"}`}>{isOn && "✓"}</span>
          <span className={isOn ? "text-[#52607a] line-through" : ""}>{text}</span>
          {pointer}
        </span>
      );
    case "item":
      return <span className={`flex items-center gap-2 text-[0.9375rem] whitespace-nowrap before:size-1.5 before:rounded-full before:bg-[#8794ad] ${fresh}`}>{text}</span>;
    case "link":
      return (
        <span className={`relative text-[0.9375rem] whitespace-nowrap text-[#2450d8] underline ${fresh}`}>
          {text}
          {pointer}
        </span>
      );
    case "error":
      return <span className={`flex h-full w-full items-center truncate rounded-md bg-[#fde4e1] px-2.5 text-sm font-semibold text-[#a1241b] ${isNew ? "pop" : ""}`}>{text}</span>;
    case "loading":
      return (
        <span className="flex h-3.5 flex-1 items-center rounded bg-[#dbe2ef] motion-safe:animate-pulse" style={{ maxWidth: text ? undefined : "70%" }}>
          <span className="pl-2 text-xs whitespace-nowrap text-[#44516b]">{text}</span>
        </span>
      );
    case "image":
      return (
        <span className={`flex h-full flex-1 items-center justify-center gap-2 rounded-md bg-[#dbe2ef] text-sm font-medium text-[#44516b] ${isNew ? "pop" : ""}`}>
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" strokeLinejoin="round">
            <path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01" />
          </svg>
          {text}
        </span>
      );
    default:
      return <span className={`truncate text-[0.9375rem] ${fresh}`}>{text}</span>;
  }
}

// Where the person clicks.
function Pointer() {
  return (
    <svg viewBox="0 0 24 24" className="pop absolute -right-2.5 -bottom-3.5 z-3 size-7 fill-[#0c1526] stroke-white stroke-[1.5]" strokeLinejoin="round">
      <path d="M5 2.5l14 8.5-6.2 1.3L16 19l-3 1.5-3.2-6.8L5 18z" />
    </svg>
  );
}

const words: Record<string, string> = { title: "heading", button: "button", input: "field", item: "item", link: "link", error: "error", loading: "loading", image: "image" };

export function describeScreen({ url, lines }: ScreenState) {
  const parts = lines.flat().map((line) => {
    const { kind, text, isOn } = readLine(line);
    if (kind === "check") return `${isOn ? "checked" : "not checked"} ${text}`;
    return [words[kind], text].filter(Boolean).join(" ");
  });
  return `The screen${url ? ` at ${url}` : ""} shows: ${parts.join(", ") || "nothing"}.`;
}
