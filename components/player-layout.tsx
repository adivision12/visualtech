"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { Section } from "@/lib/program";
import { paceOf, useSpeed } from "@/lib/use-speed";
import type { Output } from "@/lib/output";
import { showPicture } from "@/lib/show-picture";
import type { Quiz } from "@/lib/use-lesson-player";
import { CodePanel, LINE, type Files, type Variables } from "./code-panel";
import { PredictionSwitch } from "./prediction-switch";
import { asks, Feedback, QuestionOptions, QuizRoom, Score } from "./question-card";

type PlayerLayoutProps = {
  stage: ReactNode;
  result: string; // read aloud, because the stage shows it as a picture
  reason: string;
  allReasons?: string[]; // of every step, to keep room for the longest
  quiz?: Quiz; // for lessons that ask questions
  tabs?: ReactNode; // the chapters, where there are some
  children?: ReactNode; // the player controls
  code?: string[]; // in JavaScript
  codeRoom?: number; // the most lines it has in any step, where the code changes
  section?: Section; // when only one method of the program is shown
  activeLine?: number | [first: number, last: number];
  files?: Files;
  variables?: Variables;
  allVariables?: Variables[];
  output?: Output;
  shownOutput?: number;
};

// How every visual looks: the stage, why this step happens, the controls, and the code.
export function PlayerLayout({
  stage,
  result,
  reason,
  allReasons = [],
  quiz,
  tabs,
  children,
  code,
  codeRoom = code?.length ?? 0,
  section,
  activeLine,
  files,
  variables,
  allVariables,
  output,
  shownOutput,
}: PlayerLayoutProps) {
  const textRef = useRef<HTMLDivElement>(null);
  const question = quiz?.question;
  const pace = paceOf(useSpeed());
  // Of texts with nearly the same length, any one can need the most lines.
  const longest = allReasons.toSorted((a, b) => b.length - a.length).slice(0, 6);
  // Every button and tab of the player changes the picture.
  const [isUsed, setIsUsed] = useState(false);
  const onPress = ({ currentTarget, target }: MouseEvent<HTMLElement>) => {
    if (!(target as Element).closest("button, input[type=range]")) return;
    setIsUsed(true);
    showPicture(currentTarget);
  };
  return (
    <div style={pace} className={`mt-4 grid min-h-(--player-room) overflow-clip rounded-xl border border-line bg-stage-deep ${code ? besideCode : ""}`}>
      <section aria-label="Visualization" onClick={onPress} className="@container flex min-w-0 flex-col">
        {(tabs || quiz) && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line bg-surface px-2 sm:px-3">
            {tabs}
            {quiz && <PredictionSwitch />}
          </div>
        )}
        <div data-picture className="stage-floor flex flex-1 flex-col justify-center px-4 py-4 sm:px-5">{stage}</div>
        {/* The text and the buttons are always on the screen, even when the picture is higher than the window.
            On a phone they start below the picture, because they would hide it. */}
        <div data-controls className={`bottom-0 z-10 border-t border-line bg-surface px-4 sm:px-5 ${isUsed ? "[@media(height>=30rem)]:sticky" : "sm:[@media(height>=30rem)]:sticky"}`}>
          {/* The hidden texts keep the height, so the buttons do not move between steps. */}
          <div className="grid py-2 text-[1.0625rem] sm:py-3 leading-6.5 *:col-start-1 *:row-start-1">
            <div className={question && asks}>
              <div ref={textRef} tabIndex={-1} aria-live="polite" aria-atomic="true" className="max-w-[65ch] outline-none!">
                <p className="sr-only">{result}.</p>
                {question ? <p className="font-semibold">{question.text}</p> : <Explanation reason={reason} quiz={quiz} />}
              </div>
              {question && (
                <QuestionOptions
                  question={question}
                  onChoose={(option) => {
                    quiz.choose(option);
                    // The pressed button disappears, so give keyboard focus a new home.
                    textRef.current?.focus({ preventScroll: true });
                  }}
                />
              )}
            </div>
            {longest.map((text, i) => (
              <p key={i} aria-hidden="true" className="invisible max-w-[65ch]">
                {text}
              </p>
            ))}
            {quiz && <QuizRoom questions={quiz.all} reasons={allReasons} />}
          </div>
          {children && <div className="border-t border-line py-2 sm:py-2.5">{children}</div>}
        </div>
      </section>
      {code && (
        <CodeColumn rows={(files?.room ?? codeRoom) + (output?.input ? 2 : 0)} hasOutput={Boolean(output)} hasVariables={Boolean(variables)}>
          <CodePanel lines={code} {...{ section, activeLine, files, variables, allVariables, output, shownOutput }} />
        </CodeColumn>
      )}
    </div>
  );
}

// The picture on the left, and the program on the right.
export const besideCode = "xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]";

type CodeColumnProps = { rows: number; hasOutput?: boolean; hasVariables?: boolean; children: ReactNode };

// Beside the picture, a long program scrolls in its own place. Otherwise it would push the buttons off the screen.
export function CodeColumn({ rows, hasOutput, hasVariables, children }: CodeColumnProps) {
  const wanted = rows * LINE + 5.5 + (hasOutput ? 4.5 : 0) + (hasVariables ? 5.5 : 0); // in rem, about what the program needs
  return (
    <div className="relative min-w-0 max-xl:border-t max-xl:border-stage">
      <div aria-hidden="true" className="max-xl:hidden" style={{ height: `min(${wanted}rem, 100svh - 12.5rem)` }} />
      <div className="flex flex-col xl:absolute xl:inset-0">{children}</div>
    </div>
  );
}

function Explanation({ reason, quiz }: { reason: string; quiz?: Quiz }) {
  const { feedback, score } = quiz ?? {};
  return (
    <>
      <p>
        {feedback && <Feedback {...feedback} />}
        {reason}
      </p>
      {score && <Score {...score} />}
    </>
  );
}

// The step's short text for visuals that do not point an arrow with it.
export function StageCaption({ children }: { children: string }) {
  return (
    // On a phone there is always room for two lines, so nothing moves between steps.
    <div aria-hidden="true" className="flex min-h-17.5 items-start justify-center pb-2 sm:min-h-13 sm:pb-0">
      <p
        key={children}
        className="pop rounded-xl bg-stage-ink px-4 py-2 text-center text-lg leading-tight font-bold text-balance text-stage"
      >
        {children}
      </p>
    </div>
  );
}
