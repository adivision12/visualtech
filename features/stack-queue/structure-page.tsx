import { AlgorithmFront } from "@/components/algorithm-front";
import { Lesson } from "@/components/lesson";
import { ProgramsProvider } from "@/components/programs";
import { loadPrograms } from "@/lib/load-programs";
import { loadStructureContent } from "./content";
import type { StructureName } from "./structures";
import { TryStructure } from "./try-structure";
import { WatchStructure } from "./watch-structure";

type StructurePageProps = { name: StructureName; title: string; summary: string };

export function StructurePage({ name, title, summary }: StructurePageProps) {
  const content = loadStructureContent(name);

  return (
    <ProgramsProvider programs={loadPrograms(name)}>
      <Lesson
        title={title}
        description={content.description ?? summary}
        front={<AlgorithmFront {...content} />}
        watch={<WatchStructure name={name} content={content} />}
        tryIt={<TryStructure name={name} code={content.code} />}
      />
    </ProgramsProvider>
  );
}
