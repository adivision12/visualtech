"use client";

import { useMemo } from "react";
import { StoryControls } from "@/components/story-controls";
import { useStoryPlayer } from "@/lib/use-story-player";
import { createStructureStory } from "./story";
import { StructurePanels } from "./structure-panels";
import type { StructureContent, StructureName } from "./structures";

export function WatchStructure({ name, content }: { name: StructureName; content: StructureContent }) {
  const story = useMemo(() => createStructureStory(name, content), [name, content]);
  const player = useStoryPlayer(story);

  return (
    <StructurePanels
      name={name}
      code={content.code}
      state={story.steps[player.index]}
      allReasons={story.steps.map(({ reason }) => reason)}
    >
      <StoryControls story={story} player={player} />
    </StructurePanels>
  );
}
