"use client";

import { useMemo } from "react";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
import { pickQuestions } from "@/lib/questions";
import { useStoryPlayer } from "@/lib/use-story-player";
import { displayHeights } from "./layout";
import { createSystemStory, type SystemLesson } from "./system";
import { SystemDiagram } from "./system-diagram";

export function WatchSystem({ lesson }: { lesson: SystemLesson }) {
  const story = useMemo(() => createSystemStory(lesson), [lesson]);
  const displays = useMemo(() => displayHeights(story.steps), [story]);
  const questions = useMemo(
    () => pickQuestions(story.steps.flatMap(({ ask }, i) => (ask ? [[i, ask]] : []))),
    [story],
  );
  const player = useStoryPlayer(story, questions);
  const step = story.steps[player.shownIndex];
  const { result, reason } = step;

  return (
    <PlayerLayout
      stage={
        <>
          <StageCaption>{result}</StageCaption>
          <SystemDiagram parts={lesson.parts} links={lesson.links} ring={lesson.ring} displays={displays} step={step} stepKey={player.shownIndex} />
        </>
      }
      result={result}
      reason={reason}
      quiz={player.quiz}
      tabs={<StoryTabs chapters={story.chapters} player={player} />}
      allReasons={story.steps.map(({ reason }) => reason)}
    >
      <PlayerControls stepCount={story.steps.length} {...player} />
    </PlayerLayout>
  );
}
