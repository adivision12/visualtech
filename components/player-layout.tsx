"use client";

import type { ReactNode } from "react";
import type { Section } from "@/lib/program";
import { paceOf, useSpeed } from "@/lib/use-speed";
import { CodePanel, type Variables } from "./code-panel";

type PlayerLayoutProps = {
  stage: ReactNode;
  result: string; // read aloud, because the stage shows it as a picture
  reason: string;
  allReasons?: string[]; // of every step, to keep room for the longest
  children?: ReactNode; // the player controls
  code?: string[]; // in JavaScript
  section?: Section; // when only one method of the program is shown
  activeLine?: number;
  variables?: Variables;
  allVariables?: Variables[];
};

// How every visual looks: the stage, why this step happens, the controls, and the code.
export function PlayerLayout({
  stage,
  result,
  reason,
  allReasons = [],
  children,
  code,
  section,
  activeLine,
  variables,
  allVariables,
}: PlayerLayoutProps) {
  const pace = paceOf(useSpeed());
  // Of texts with nearly the same length, any one can need the most lines.
  const longest = allReasons.toSorted((a, b) => b.length - a.length).slice(0, 6);
  return (
    <div
      style={pace}
      className={`mt-5 grid overflow-clip rounded-3xl bg-stage-deep ${
        code ? "xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : "max-w-4xl"
      }`}
    >
      <section aria-label="Visualization" className="flex min-w-0 flex-col">
        <div className="stage-floor flex-1 px-4 py-5 sm:px-8 sm:py-6">{stage}</div>
        <div className="flex flex-col gap-3.5 bg-surface px-4 py-4 sm:px-8">
          <div aria-live="polite" aria-atomic="true">
            <p className="sr-only">{result}.</p>
            {/* The hidden text keeps the height, so the buttons do not move between steps. */}
            <div className="grid max-w-[65ch] text-lg leading-7 *:col-start-1 *:row-start-1">
              <p>{reason}</p>
              {longest.map((text, i) => (
                <p key={i} aria-hidden="true" className="invisible">
                  {text}
                </p>
              ))}
            </div>
          </div>
          {children}
        </div>
      </section>
      {code && <CodePanel lines={code} section={section} activeLine={activeLine} variables={variables} allVariables={allVariables} />}
    </div>
  );
}

// The step's short text for visuals that do not point an arrow with it.
export function StageCaption({ children }: { children: string }) {
  return (
    <div aria-hidden="true" className="flex min-h-15 items-start justify-center">
      <p
        key={children}
        className="pop rounded-2xl bg-stage-ink px-4 py-2 text-center text-lg leading-tight font-bold text-balance text-stage"
      >
        {children}
      </p>
    </div>
  );
}
