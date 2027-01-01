import { Lesson } from "@/components/lesson";
import { finalLinks, type SystemLesson } from "./system";
import { SystemDiagram } from "./system-diagram";
import { WatchSystem } from "./watch-system";

type SystemPageProps = { title: string; description: string; lesson: SystemLesson };

export function SystemPage({ title, description, lesson }: SystemPageProps) {
  return (
    <Lesson
      title={title}
      description={description}
      front={<SystemFront {...lesson} />}
      watch={<WatchSystem lesson={lesson} />}
    />
  );
}

function SystemFront(lesson: SystemLesson) {
  const { parts, ring, ideas, tradeoffs } = lesson;
  return (
    <div className="mt-6 grid items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="stage-floor min-w-0 rounded-xl p-5 sm:p-8">
        <SystemDiagram parts={parts} links={finalLinks(lesson)} ring={ring} />
      </div>
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="text-2xl font-semibold">Key ideas</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-lg marker:text-muted">
            {ideas.map((idea) => (
              <li key={idea} className="pl-1">
                {idea}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">What to weigh up</h2>
          <dl className="mt-3 space-y-4">
            {tradeoffs.map(([label, text]) => (
              <div key={label}>
                <dt className="text-lg font-semibold">{label}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
