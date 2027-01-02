"use client";

import { useRef, type ReactNode } from "react";
import type { Section } from "@/lib/program";
import { paceOf, useSpeed } from "@/lib/use-speed";
import type { Output } from "@/lib/output";
import type { Quiz } from "@/lib/use-lesson-player";
import { CodePanel, type Files, type Variables } from "./code-panel";
import { PredictionSwitch } from "./prediction-switch";
import { Feedback, QuestionOptions, QuizRoom, Score } from "./question-card";

type PlayerLayoutProps = {
  stage: ReactNode;
  result: string; // read aloud, because the stage shows it as a picture
  reason: string;
  allReasons?: string[]; // of every step, to keep room for the longest
  quiz?: Quiz; // for lessons that ask questions
  children?: ReactNode; // the player controls
  code?: string[]; // in JavaScript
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
  children,
  code,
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
  return (
    <>
      {quiz && <PredictionSwitch />}
      <div
        style={pace}
        className={`${quiz ? "mt-3" : "mt-5"} grid overflow-clip rounded-xl border border-line bg-stage-deep ${
          !code ? "max-w-4xl" : files ? "xl:grid-cols-2" : "xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
        }`}
      >
        <section aria-label="Visualization" className="flex min-w-0 flex-col">
          <div className="stage-floor flex-1 px-4 py-5 sm:px-8 sm:py-6">{stage}</div>
          <div className="flex flex-col gap-3.5 bg-surface px-4 py-4 sm:px-8">
            {/* The hidden texts keep the height, so the buttons do not move between steps. */}
            <div className="grid text-lg leading-7 *:col-start-1 *:row-start-1">
              <div>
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
            {children}
          </div>
        </section>
        {code && <CodePanel lines={code} {...{ section, activeLine, files, variables, allVariables, output, shownOutput }} />}
      </div>
    </>
  );
}

function Explanation({ reason, quiz }: { reason: string; quiz?: Quiz }) {
  const { feedback, score } = quiz ?? {};
  return (
    <>
      {feedback && <Feedback {...feedback} />}
      <p>{reason}</p>
      {score && <Score {...score} />}
    </>
  );
}

// The step's short text for visuals that do not point an arrow with it.
export function StageCaption({ children }: { children: string }) {
  return (
    // On a phone there is always room for two lines, so nothing moves between steps.
    <div aria-hidden="true" className="flex min-h-17.5 items-start justify-center pb-2 sm:min-h-15 sm:pb-0">
      <p
        key={children}
        className="pop rounded-xl bg-stage-ink px-4 py-2 text-center text-lg leading-tight font-bold text-balance text-stage"
      >
        {children}
      </p>
    </div>
  );
}
