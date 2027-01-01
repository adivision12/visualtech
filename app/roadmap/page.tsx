import Link from "next/link";
import { ComingGrid } from "@/components/coming-grid";
import { SubjectIcon } from "@/components/subject-icon";
import { readyLessons, subjects } from "@/lib/catalog";
import { comingSubjects } from "@/lib/coming";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Roadmap",
  description: "What you can learn on VisualTech today, and what comes next: React, the browser, how AI works, Next.js, Node.js, Git, SQL and more.",
  path: "/roadmap",
});

const planned = subjects.flatMap(({ name, slug, levels }) => {
  const topics = levels.flatMap((level) => level.topics).filter(({ lessons }) => lessons.some((lesson) => !lesson.slug));
  return topics.length > 0 ? [{ name, slug, topics }] : [];
});

export default function RoadmapPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-4xl font-semibold sm:text-5xl">Roadmap</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-muted">What is ready, what comes next, and what we only dream about. We do not promise dates, because every lesson is tested first.</p>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold sm:text-3xl">Ready now</h2>
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {subjects.map((subject) => (
            <li key={subject.slug}>
              <Link href={`/${subject.slug}`} className="card flex h-full items-center gap-4 p-5">
                <SubjectIcon slug={subject.slug} />
                <span>
                  <span className="block text-lg font-semibold">{subject.name}</span>
                  <span className="block text-muted">{subject.levels.flatMap(readyLessons).length} lessons in 3 levels</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold sm:text-3xl">Next</h2>
        <p className="mt-2 mb-6 max-w-[60ch] text-lg text-muted">New subjects that fit our pictures best. Tell us which one you need.</p>
        <ComingGrid showsLessons only={comingSubjects.filter(({ isNext }) => isNext)} />
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold sm:text-3xl">Later</h2>
        <div className="mt-6">
          <ComingGrid showsLessons only={comingSubjects.filter(({ isNext }) => !isNext)} />
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold sm:text-3xl">More in the subjects you know</h2>
        <div className="mt-6 grid grid-cols-1 gap-x-14 gap-y-10 md:grid-cols-2">
          {planned.map(({ name, slug, topics }) => (
            <div key={slug} className="border-t-2 border-accent pt-4">
              <h3 className="text-xl font-semibold">{name}</h3>
              <dl className="mt-3 space-y-4">
                {topics.map((topic) => (
                  <div key={topic.name}>
                    <dt className="font-medium">
                      {topic.name}, {topic.lessons.length} lessons
                    </dt>
                    <dd className="text-muted">{topic.lessons.map(({ title }) => title).join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
