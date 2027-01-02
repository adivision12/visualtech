"use client";

import { useMemo } from "react";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
import { useStoryPlayer } from "@/lib/use-story-player";
import { askWhereNext } from "./questions";
import { SearchPanels } from "./search-panels";
import type { SearchContent } from "./step";
import { createBinarySearchStory } from "./story";

export function WatchSearch({ content }: { content: SearchContent }) {
  const story = useMemo(() => createBinarySearchStory(content), [content]);
  const questions = useMemo(() => askWhereNext(story.steps, content.example.target), [story, content]);
  const player = useStoryPlayer(story, questions);

  return (
    <SearchPanels {...content.example} code={content.code} steps={story.steps} index={player.shownIndex} answerAt={story.chapters[2].start - 1} quiz={player.quiz} tabs={<StoryTabs chapters={story.chapters} player={player} />}>
      <PlayerControls stepCount={story.steps.length} {...player} />
    </SearchPanels>
  );
}
