import Link from "next/link";
import { CodePanel } from "@/components/code-panel";
import { Lesson } from "@/components/lesson";
import { loadTour, type Tour } from "./lessons";
import { LiveDemo } from "./live-demo";
import { WatchTour } from "./watch-tour";

type TourPageProps = { slug: string; title: string; summary: string };

export function TourPage({ slug, title, summary }: TourPageProps) {
  const tour = loadTour(slug);
  const { story, panels, programs, output, run } = tour;
  return (
    <Lesson
      title={title}
      description={summary}
      front={<TourFront {...tour} />}
      frontName="Overview"
      watch={<WatchTour {...{ story, panels, programs, output }} />}
      tryIt={run === "react" ? <LiveDemo slug={slug} program={programs[0]} /> : undefined}
    />
  );
}

function TourFront({ subject, programs, output, ideas, uses, interview, run }: Tour) {
  return (
    <div className="mt-6 grid items-start gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <section className="min-w-0">
        <h2 className="mb-3 text-2xl font-semibold">{run === "typescript" ? "What does TypeScript say?" : output ? "What does it print?" : "The code"}</h2>
        <div className="flex flex-col gap-3">
          {programs.map(({ name, lines }, i) => (
            <div key={name} className="min-w-0 overflow-clip rounded-xl bg-stage-deep">
              <CodePanel lines={lines} files={{ names: [name], current: 0 }} output={i === programs.length - 1 ? output : undefined} />
            </div>
          ))}
        </div>
        <p className="mt-3 text-lg text-muted">{output ? "Take a guess first. Then open the output, or watch it run." : "Read it first. Then watch what happens, step by step."}</p>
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
          <h2 className="text-2xl font-semibold">In real projects</h2>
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
      <section className="xl:col-span-2">
        <h2 className="text-2xl font-semibold">Asked in interviews</h2>
        <p className="mt-1 text-muted">Say your answer out loud first. Then open ours.</p>
        <div className="mt-4 max-w-4xl divide-y divide-line border-y border-line">
          {interview.map(([question, answer]) => (
            <details key={question} className="group" suppressHydrationWarning>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-medium hover:text-accent [&::-webkit-details-marker]:hidden">
                {question}
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-current stroke-2 group-open:rotate-45 motion-safe:transition-transform" strokeLinecap="round">
                  <path d="M8 2v12M2 8h12" />
                </svg>
              </summary>
              <p className="max-w-[70ch] pb-5 text-lg text-muted">{answer}</p>
            </details>
          ))}
        </div>
        <Link href={`/${subject}/interview`} className="mt-4 inline-block py-2 font-medium text-accent underline underline-offset-4">
          All interview questions of this subject
        </Link>
      </section>
    </div>
  );
}
