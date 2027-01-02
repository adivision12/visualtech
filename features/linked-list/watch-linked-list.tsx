"use client";

import { useMemo } from "react";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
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
    <ListPanels steps={story.steps} index={player.shownIndex} quiz={player.quiz} tabs={<StoryTabs chapters={story.chapters} player={player} />}>
      <PlayerControls stepCount={story.steps.length} {...player} />
    </ListPanels>
  );
}
