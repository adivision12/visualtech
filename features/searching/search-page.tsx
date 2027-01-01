import { AlgorithmFront } from "@/components/algorithm-front";
import { Lesson } from "@/components/lesson";
import { ProgramsProvider } from "@/components/programs";
import { loadPrograms } from "@/lib/load-programs";
import { loadSearchContent } from "./content";
import { createBinarySearchSteps } from "./binary-search";
import { outputOf } from "./output";
import { TrySearch } from "./try-search";
import { WatchSearch } from "./watch-search";

export function BinarySearchPage({ title, summary }: { title: string; summary: string }) {
  const content = loadSearchContent();

  const { values, target } = content.example;
  const answer = createBinarySearchSteps(values, target, content.code).at(-1)!;

  return (
    <ProgramsProvider programs={loadPrograms("binary-search")}>
      <Lesson
        title={title}
        description={content.description ?? summary}
        front={<AlgorithmFront {...content} output={outputOf(values, target, answer)} />}
        watch={<WatchSearch content={content} />}
        tryIt={<TrySearch content={content} />}
      />
    </ProgramsProvider>
  );
}
