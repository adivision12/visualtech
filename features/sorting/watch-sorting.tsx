"use client";

import { useMemo } from "react";
import { StoryControls } from "@/components/story-controls";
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
    >
      <StoryControls story={story} player={player} />
    </SortPanels>
  );
}
