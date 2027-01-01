import { AlgorithmFront } from "@/components/algorithm-front";
import { Lesson } from "@/components/lesson";
import { ProgramsProvider } from "@/components/programs";
import { loadPrograms } from "@/lib/load-programs";
import { loadSearchContent } from "./content";
import { TrySearch } from "./try-search";
import { WatchSearch } from "./watch-search";

export function BinarySearchPage({ title, summary }: { title: string; summary: string }) {
  const content = loadSearchContent();

  return (
    <ProgramsProvider programs={loadPrograms("binary-search")}>
      <Lesson
        title={title}
        description={content.description ?? summary}
        front={<AlgorithmFront {...content} />}
        watch={<WatchSearch content={content} />}
        tryIt={<TrySearch content={content} />}
      />
    </ProgramsProvider>
  );
}
