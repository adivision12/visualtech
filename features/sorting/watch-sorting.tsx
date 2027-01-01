"use client";

import { useMemo } from "react";
import { StoryControls } from "@/components/story-controls";
import { useStoryPlayer } from "@/lib/use-story-player";
import { sortAlgorithms, type SortSlug } from "./algorithms";
import { SortPanels } from "./sort-panels";
import type { SortContent } from "./step";
import { createSortStory } from "./story";

export function WatchSorting({ slug, content }: { slug: SortSlug; content: SortContent }) {
  const story = useMemo(() => createSortStory(slug, content), [slug, content]);
  const player = useStoryPlayer(story);

  return (
    <SortPanels
      code={content.code}
      algorithm={sortAlgorithms[slug]}
      steps={story.steps}
      index={player.index}
    >
      <StoryControls story={story} player={player} />
    </SortPanels>
  );
}
