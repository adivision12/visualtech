"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { CodePanel } from "@/components/code-panel";
import { besideCode, CodeColumn } from "@/components/player-layout";
import type { Program } from "./lessons";

const MOST = 40; // printed lines on the screen

// The program of a React lesson, really running. It is the same file as the one that is shown.
export function LiveDemo({ slug, program }: { slug: string; program: Program }) {
  const box = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  const [prints, setPrints] = useState<{ id: number; text: string; isError?: boolean }[]>([]);

  useEffect(() => {
    const page = box.current!;
    let root: Root | undefined;
    let isOver = false;
    let count = 0;
    // The program uses the normal console, so its lines are read from there while it is on the page.
    const log = console.log;
    const print = (text: string, isError = false) => {
      const id = count++;
      // Later, because React does not allow a change here while the program renders.
      queueMicrotask(() => !isOver && setPrints((before) => [...before, { id, text, isError }].slice(-MOST)));
    };
    console.log = (...values: unknown[]) => {
      log(...values);
      const text = values.map(String).join(" ");
      if (!text.startsWith("[")) print(text); // such a line is from the tools of a developer
    };
    // An error that nobody catches, for example in a click. A real console shows it too.
    const showError = ({ error }: ErrorEvent) => error && print(String(error), true);
    window.addEventListener("error", showError);
    import(`@/content/react/${slug}/app.jsx`).then(({ default: App }) => {
      if (isOver) return;
      // A root of its own, so the program renders exactly as often as it would alone.
      root = createRoot(page.appendChild(document.createElement("div")));
      root.render(<App />);
    });
    return () => {
      isOver = true;
      console.log = log;
      window.removeEventListener("error", showError);
      // Later, because React does not unmount one root while it renders another.
      queueMicrotask(() => root?.unmount());
      page.replaceChildren();
    };
  }, [slug, round]);

  const restart = () => {
    setPrints([]);
    setRound(round + 1);
  };
  return (
    <div className={`mt-4 grid overflow-clip rounded-xl border border-line bg-stage-deep ${besideCode}`}>
      <section aria-label="The running program" className="stage-floor flex min-w-0 flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-semibold">This is the real program. Use it.</p>
          <button type="button" onClick={restart} className="min-h-11 rounded-lg border-2 border-stage-line px-4 font-semibold hover:bg-stage-line/30">
            Start again
          </button>
        </div>
        <div key={round} ref={box} className="demo min-h-44 rounded-lg bg-[#f7f9fd] p-4 text-[#0c1526]" />
        <div className="flex flex-1 flex-col rounded-xl bg-stage-deep px-4 py-3">
          <h2 className="text-sm font-semibold tracking-normal text-stage-muted">Console</h2>
          <ol aria-live="polite" className="mt-2 flex max-h-72 min-h-24 flex-wrap content-start gap-2 overflow-y-auto">
            {prints.map(({ id, text, isError }) => (
              <li key={id} className={`pop rounded-md px-2.5 font-mono text-sm leading-7 font-semibold text-on-piece ${isError ? "bg-fail" : "bg-done"}`}>
                {text}
              </li>
            ))}
            {prints.length === 0 && <li className="text-stage-muted">Nothing printed yet.</li>}
          </ol>
        </div>
      </section>
      <CodeColumn rows={program.lines.length}>
        <CodePanel lines={program.lines} files={{ names: [program.name], current: 0 }} />
      </CodeColumn>
    </div>
  );
}
