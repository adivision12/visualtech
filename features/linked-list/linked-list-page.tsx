import { AlgorithmFront } from "@/components/algorithm-front";
import { Lesson } from "@/components/lesson";
import { ProgramsProvider } from "@/components/programs";
import { loadPrograms } from "@/lib/load-programs";
import { loadLinkedListContent } from "./content";
import { TryLinkedList } from "./try-linked-list";
import { WatchLinkedList } from "./watch-linked-list";

export function LinkedListPage({ title, summary }: { title: string; summary: string }) {
  const content = loadLinkedListContent();

  return (
    <ProgramsProvider programs={loadPrograms("linked-list")}>
      <Lesson
        title={title}
        description={content.description ?? summary}
        front={<AlgorithmFront {...content} />}
        watch={<WatchLinkedList content={content} />}
        tryIt={<TryLinkedList content={content} />}
      />
    </ProgramsProvider>
  );
}
