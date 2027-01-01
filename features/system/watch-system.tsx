"use client";

import { useMemo } from "react";
import { PlayerLayout, StageCaption } from "@/components/player-layout";
import { StoryControls } from "@/components/story-controls";
import { useStoryPlayer } from "@/lib/use-story-player";
import { displayHeights } from "./layout";
import { createSystemStory, type SystemLesson } from "./system";
import { SystemDiagram } from "./system-diagram";

export function WatchSystem({ lesson }: { lesson: SystemLesson }) {
  const story = useMemo(() => createSystemStory(lesson), [lesson]);
  const displays = useMemo(() => displayHeights(story.steps), [story]);
  const player = useStoryPlayer(story);
  const { result, reason } = story.steps[player.index];

  return (
    <PlayerLayout
      stage={
        <>
          <StageCaption>{result}</StageCaption>
          <SystemDiagram parts={lesson.parts} links={lesson.links} ring={lesson.ring} displays={displays} step={story.steps[player.index]} stepKey={player.index} />
        </>
      }
      result={result}
      reason={reason}
      allReasons={story.steps.map(({ reason }) => reason)}
    >
      <StoryControls story={story} player={player} />
    </PlayerLayout>
  );
}
