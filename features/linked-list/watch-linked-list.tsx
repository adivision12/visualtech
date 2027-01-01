"use client";

import { useMemo } from "react";
import { StoryControls } from "@/components/story-controls";
import { collectQuestions } from "@/lib/questions";
import { useStoryPlayer } from "@/lib/use-story-player";
import type { LinkedListContent } from "./linked-list";
import { ListPanels } from "./list-panels";
import { createLinkedListStory } from "./story";

export function WatchLinkedList({ content }: { content: LinkedListContent }) {
  const story = useMemo(() => createLinkedListStory(content), [content]);
  const questions = useMemo(() => collectQuestions(story.steps), [story]);
  const player = useStoryPlayer(story, questions);

  return (
    <ListPanels steps={story.steps} index={player.shownIndex} quiz={player.quiz}>
      <StoryControls story={story} player={player} />
    </ListPanels>
  );
}
