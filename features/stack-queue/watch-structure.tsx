"use client";

import { useMemo } from "react";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
import { useStoryPlayer } from "@/lib/use-story-player";
import { askWhichOne, createStructureStory } from "./story";
import { StructurePanels } from "./structure-panels";
import type { StructureContent, StructureName } from "./structures";

export function WatchStructure({ name, content }: { name: StructureName; content: StructureContent }) {
  const story = useMemo(() => createStructureStory(name, content), [name, content]);
  const questions = useMemo(() => askWhichOne(story.steps), [story]);
  const player = useStoryPlayer(story, questions);

  return (
    <StructurePanels
      name={name}
      code={content.code}
      state={story.steps[player.shownIndex]}
      quiz={player.quiz}
      tabs={<StoryTabs chapters={story.chapters} player={player} />}
      allReasons={story.steps.map(({ reason }) => reason)}
    >
      <PlayerControls stepCount={story.steps.length} {...player} />
    </StructurePanels>
  );
}
