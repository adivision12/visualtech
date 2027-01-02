"use client";

import { useMemo, useState, type ReactNode } from "react";
import { CodePanel } from "@/components/code-panel";
import { PlayerControls } from "@/components/player-controls";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import { StoryTabs } from "@/components/story-tabs";
import type { Output } from "@/lib/output";
import { pickQuestions } from "@/lib/questions";
import { useLessonPlayer, type Quiz } from "@/lib/use-lesson-player";
import { useStoryPlayer } from "@/lib/use-story-player";
import { readingTime } from "@/lib/story";
import { useWidth } from "@/lib/use-width";
import { JsPicture, pictureHeight } from "./js-picture";
import type { JsLesson } from "./lessons";
import type { JsStep } from "./step";

// These lessons are short, so unlike in the algorithms even the first question counts.
const questionsOf = (steps: JsStep[]) => pickQuestions(steps.flatMap(({ ask }, i) => (ask ? [[i, ask]] : [])));

export function WatchJs({ story, code, output }: Pick<JsLesson, "story" | "code" | "output">) {
  const questions = useMemo(() => questionsOf(story.steps), [story]);
  const player = useStoryPlayer(story, questions);
  return (
    <JsPanels steps={story.steps} index={player.shownIndex} code={code} output={output} quiz={player.quiz} tabs={<StoryTabs chapters={story.chapters} player={player} />}>
      <PlayerControls stepCount={story.steps.length} {...player} />
    </JsPanels>
  );
}

// The learner changes the program with a button, and sees what is different.
export function TryJs({ versions }: Pick<JsLesson, "versions">) {
  const [chosen, setChosen] = useState(0);
  return (
    <>
      <fieldset className="mt-6">
        <legend className="text-lg font-semibold">Choose a program</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {versions.map(({ label }, i) => (
            <label
              key={label}
              className="flex min-h-11 cursor-pointer items-center rounded-xl border border-line bg-surface px-4 font-medium hover:bg-soft has-checked:border-accent has-checked:bg-soft has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent"
            >
              <input type="radio" name="version" checked={i === chosen} onChange={() => setChosen(i)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <PlayVersion key={chosen} {...versions[chosen]} />
    </>
  );
}

function PlayVersion({ code, output, steps }: JsLesson["versions"][number]) {
  const questions = useMemo(() => questionsOf(steps), [steps]);
  const player = useLessonPlayer(steps.length, (index) => readingTime(steps[index].reason), false, questions);
  return (
    <>
      {/* On a phone the program comes first, because the learner has to read it before the guess. */}
      <div className="mt-4 overflow-clip rounded-xl bg-stage-deep xl:hidden">
        <CodePanel lines={code} activeLine={steps[player.shownIndex].line} output={output} shownOutput={steps[player.shownIndex].prints.length} />
      </div>
      <div className="max-xl:[&_section[aria-label=Code]]:hidden">
        <JsPanels steps={steps} index={player.shownIndex} code={code} output={output} quiz={player.quiz}>
          <PlayerControls stepCount={steps.length} {...player} />
        </JsPanels>
      </div>
    </>
  );
}

type JsPanelsProps = { steps: JsStep[]; index: number; code: string[]; output: Output; quiz?: Quiz; tabs?: ReactNode; children: ReactNode };

function JsPanels({ steps, index, code, output, quiz, tabs, children }: JsPanelsProps) {
  const [measure, width] = useWidth();
  const { result, reason, line, prints } = steps[index];
  const height = useMemo(() => pictureHeight(steps, width || 300), [steps, width]);
  return (
    <PlayerLayout
      stage={
        <>
          {/* On a phone the code is further down, so the line that runs is here as well. */}
          <p aria-hidden="true" className="mb-3 min-h-7 truncate rounded-lg bg-stage-deep px-3 font-mono text-xs leading-7 sm:text-sm sm:leading-7 xl:hidden">
            {line > 0 && (
              <>
                <span className="mr-3 text-stage-line">{line}</span>
                {code[line - 1].trim()}
              </>
            )}
          </p>
          <StageCaption>{result}</StageCaption>
          <div ref={measure} className="w-full" style={{ minHeight: height }}>
            {width > 0 && <JsPicture steps={steps} index={index} width={width} />}
          </div>
        </>
      }
      {...{ result, reason, quiz, tabs, code, output }}
      allReasons={steps.map(({ reason }) => reason)}
      activeLine={line}
      shownOutput={prints.length}
    >
      {children}
    </PlayerLayout>
  );
}
