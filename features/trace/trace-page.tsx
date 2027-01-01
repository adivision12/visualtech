import { AlgorithmFront } from "@/components/algorithm-front";
import { Lesson } from "@/components/lesson";
import { ProgramsProvider } from "@/components/programs";
import { loadPrograms } from "@/lib/load-programs";
import { findTraceLesson, loadTraceContent } from "./find-lesson";
import { groupOf } from "./lessons";
import { exampleOutput } from "./output";
import { TraceView } from "./trace-views";

type TracePageProps = { slug: string; title: string; summary: string };

export function TracePage({ slug, title, summary }: TracePageProps) {
  const content = loadTraceContent(slug);
  const view = { group: groupOf(slug), slug, content };

  return (
    <ProgramsProvider programs={loadPrograms(slug)}>
      <Lesson
        title={title}
        description={content.description ?? summary}
        front={<AlgorithmFront {...content} output={exampleOutput(findTraceLesson(slug))} />}
        watch={<TraceView view="watch" {...view} />}
        tryIt={<TraceView view="try" {...view} />}
      />
    </ProgramsProvider>
  );
}
