"use client";

import { useMemo } from "react";
import { StoryControls } from "@/components/story-controls";
import { useStoryPlayer } from "@/lib/use-story-player";
import type { LinkedListContent } from "./linked-list";
import { ListPanels } from "./list-panels";
import { createLinkedListStory } from "./story";

export function WatchLinkedList({ content }: { content: LinkedListContent }) {
  const story = useMemo(() => createLinkedListStory(content), [content]);
  const player = useStoryPlayer(story);

  return (
    <ListPanels steps={story.steps} index={player.index}>
      <StoryControls story={story} player={player} />
    </ListPanels>
  );
}
