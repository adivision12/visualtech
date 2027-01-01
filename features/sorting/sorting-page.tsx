import { AlgorithmFront } from "@/components/algorithm-front";
import { Lesson } from "@/components/lesson";
import { ProgramsProvider } from "@/components/programs";
import { loadPrograms } from "@/lib/load-programs";
import type { SortSlug } from "./algorithms";
import { loadSortContent } from "./content";
import { outputOf } from "./scenes";
import { createSortStory } from "./story";
import { TrySorting } from "./try-sorting";
import { WatchSorting } from "./watch-sorting";

type SortingPageProps = { slug: SortSlug; title: string; summary: string };

export function SortingPage({ slug, title, summary }: SortingPageProps) {
  const content = loadSortContent(slug);

  return (
    <ProgramsProvider programs={loadPrograms(slug)}>
      <Lesson
        title={title}
        description={content.description ?? summary}
        front={<AlgorithmFront {...content} output={outputOf(createSortStory(slug, content).steps)} />}
        watch={<WatchSorting slug={slug} content={content} />}
        tryIt={<TrySorting slug={slug} content={content} />}
      />
    </ProgramsProvider>
  );
}
