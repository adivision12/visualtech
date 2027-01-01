"use client";

import { useMemo } from "react";
import { StoryControls } from "@/components/story-controls";
import { useStoryPlayer } from "@/lib/use-story-player";
import { SearchPanels } from "./search-panels";
import type { SearchContent } from "./step";
import { createBinarySearchStory } from "./story";

export function WatchSearch({ content }: { content: SearchContent }) {
  const story = useMemo(() => createBinarySearchStory(content), [content]);
  const player = useStoryPlayer(story);

  return (
    <SearchPanels {...content.example} code={content.code} steps={story.steps} index={player.index}>
      <StoryControls story={story} player={player} />
    </SearchPanels>
  );
}
