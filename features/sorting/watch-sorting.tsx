"use client";

import { useMemo } from "react";
import { PlayerControls } from "@/components/player-controls";
import { StoryTabs } from "@/components/story-tabs";
import { useStoryPlayer } from "@/lib/use-story-player";
import { sortAlgorithms, type SortSlug } from "./algorithms";
import { SortPanels } from "./sort-panels";
import type { SortAlgorithm, SortContent } from "./step";
import { createSortStory } from "./story";

export function WatchSorting({ slug, content }: { slug: SortSlug; content: SortContent }) {
  const story = useMemo(() => createSortStory(slug, content), [slug, content]);
  const algorithm: SortAlgorithm = sortAlgorithms[slug];
  const questions = useMemo(() => algorithm.askAbout?.(story.steps), [algorithm, story]);
  const player = useStoryPlayer(story, questions);

  return (
    <SortPanels
      code={content.code}
      algorithm={algorithm}
      steps={story.steps}
      index={player.shownIndex}
      answerAt={story.chapters[2].start - 1}
      quiz={player.quiz}
      tabs={<StoryTabs chapters={story.chapters} player={player} />}
    >
      <PlayerControls stepCount={story.steps.length} {...player} />
    </SortPanels>
  );
}
