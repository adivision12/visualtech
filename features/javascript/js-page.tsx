import { CodePanel } from "@/components/code-panel";
import { Lesson } from "@/components/lesson";
import { TryJs, WatchJs } from "./js-views";
import { loadJsLesson, type JsLesson } from "./lessons";

type JsPageProps = { slug: string; title: string; summary: string };

export function JsPage({ slug, title, summary }: JsPageProps) {
  const { story, versions, ...lesson } = loadJsLesson(slug);
  return (
    <Lesson
      title={title}
      description={summary}
      front={<JsFront {...lesson} />}
      frontName="Overview"
      watch={<WatchJs story={story} code={lesson.code} output={lesson.output} />}
      tryIt={<TryJs versions={versions} />}
    />
  );
}

function JsFront({ code, output, ideas, uses }: Pick<JsLesson, "code" | "output" | "ideas" | "uses">) {
  return (
    <div className="mt-6 grid items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <section className="min-w-0">
        <h2 className="mb-3 text-2xl font-semibold">What does it print?</h2>
        <div className="min-w-0 overflow-clip rounded-xl bg-stage-deep">
          <CodePanel lines={code} output={output} />
        </div>
        <p className="mt-3 text-lg text-muted">Take a guess first. Then open the output, or watch it run.</p>
      </section>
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
          <h2 className="text-2xl font-semibold">In real code</h2>
          <dl className="mt-3 space-y-4">
            {uses.map(([label, text]) => (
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
