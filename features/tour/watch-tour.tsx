"use client";

import { useMemo } from "react";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
import { pickQuestions } from "@/lib/questions";
import { useStoryPlayer } from "@/lib/use-story-player";
import { useWidth } from "@/lib/use-width";
import { createTourLayout } from "./layout";
import type { Tour } from "./lessons";
import { TourPicture } from "./tour-picture";

export function WatchTour({ story, panels, programs, output }: Pick<Tour, "story" | "panels" | "programs" | "output">) {
  const { steps } = story;
  const questions = useMemo(() => pickQuestions(steps.flatMap(({ ask }, i) => (ask ? [[i, ask]] : []))), [steps]);
  const player = useStoryPlayer(story, questions);
  const [measure, width] = useWidth();
  const height = useMemo(() => createTourLayout(panels, steps, width || 300).height, [panels, steps, width]);
  const { result, reason, file, lines, prints } = steps[player.shownIndex];
  const program = programs[file];
  const line = lines && program.lines[lines[0] - 1];
  return (
    <PlayerLayout
      stage={
        <>
          {/* On a phone the code is further down, so the line that runs is here as well. */}
          <p aria-hidden="true" className="mb-3 min-h-7 truncate rounded-lg bg-stage-deep px-3 font-mono text-xs leading-7 sm:text-sm sm:leading-7 xl:hidden">
            {line && (
              <>
                <span className="mr-3 text-stage-line">{programs.length > 1 ? program.name.split("/").at(-1) : lines[0]}</span>
                {line.trim()}
              </>
            )}
          </p>
          <StageCaption>{result}</StageCaption>
          <div ref={measure} className="w-full" style={{ minHeight: height }}>
            {width > 0 && <TourPicture panels={panels} steps={steps} index={player.shownIndex} width={width} />}
          </div>
        </>
      }
      {...{ result, reason, output }}
      quiz={player.quiz}
      tabs={<StoryTabs chapters={story.chapters} player={player} />}
      code={program.lines}
      files={{ names: programs.map(({ name }) => name), current: file, room: Math.max(...programs.map(({ lines }) => lines.length)) }}
      allReasons={steps.map(({ reason }) => reason)}
      activeLine={lines}
      shownOutput={prints.length}
    >
      <PlayerControls stepCount={story.steps.length} {...player} />
    </PlayerLayout>
  );
}
