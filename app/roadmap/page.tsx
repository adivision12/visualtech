import Link from "next/link";
import { ComingGrid } from "@/components/coming-grid";
import { FirstWindow } from "@/components/first-window";
import { PathStart } from "@/components/path-progress";
import { RoadMap } from "@/components/road-map";
import { SubjectIcon } from "@/components/subject-icon";
import { readyLessons, subjectGroups, subjects } from "@/lib/catalog";
import { lessonLinks, pathsOf, slugsOf } from "@/lib/paths";
import { pageMetadata } from "@/lib/site";

const jobs = pathsOf("job");

export const metadata = pageMetadata({
  title: "Roadmaps",
  description: `The way to become a ${jobs.map(({ name }) => name.toLowerCase()).join(", a ")}: each stage in order, with a visual lesson for every topic.`,
  path: "/roadmap",
});

const planned = subjects.flatMap(({ name, slug, levels }) => {
  const topics = levels.flatMap((level) => level.topics).filter(({ lessons }) => lessons.some((lesson) => !lesson.slug));
  return topics.length > 0 ? [{ name, slug, topics }] : [];
});

const wide = "mx-auto w-full max-w-7xl px-5 sm:px-8";

export default function RoadmapPage() {
  return (
    <main className="flex-1">
      <FirstWindow>
        <div>
          <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl xl:text-6xl">Roadmaps</h1>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted">
            Where do you want to go? Each map shows the whole way, stage by stage. Every lesson on it is ready, and you see how far you are.
          </p>
        </div>
        <ul className="space-y-4">
          {jobs.map((path) => (
            <li key={path.slug}>
              <a href={`#${path.slug}`} className="card group block p-5 sm:px-6">
                <span className="block text-xl font-semibold group-hover:text-accent">{path.name}</span>
                <span className="mt-1 block text-muted">{path.about}</span>
                <span className="mt-2 block text-sm font-medium">
                  {path.parts.length} stages, {slugsOf(path).length} lessons. {path.time}.
                </span>
              </a>
            </li>
          ))}
        </ul>
      </FirstWindow>
      {jobs.map((path) => (
        <JobMap key={path.slug} path={path} />
      ))}

      <section className={`${wide} py-14 lg:py-20`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">All subjects</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-3">
          {subjectGroups.map((group) => (
            <div key={group.name}>
              <h3 className="text-xl font-semibold">{group.name}</h3>
              <p className="mt-1 text-muted">{group.about}</p>
              <ul className="mt-5 space-y-3">
                {group.subjects.map((subject) => (
                  <li key={subject.slug}>
                    <Link href={`/${subject.slug}`} className="card flex items-center gap-4 p-4">
                      <SubjectIcon slug={subject.slug} />
                      <span>
                        <span className="block text-lg leading-tight font-semibold">{subject.name}</span>
                        <span className="block text-muted">{subject.levels.flatMap(readyLessons).length} lessons</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line">
        <div className={`${wide} py-14 lg:py-20`}>
          <h2 className="text-3xl font-semibold sm:text-4xl">What is not here yet</h2>
          <p className="mt-3 mb-8 max-w-[60ch] text-lg text-muted">HTML and CSS are not here, because MDN teaches them very well. These are planned. We do not promise dates, because every lesson is tested first.</p>
          <ComingGrid showsLessons />
          <h3 className="mt-14 text-2xl font-semibold">More in the subjects you know</h3>
          <div className="mt-6 grid grid-cols-1 gap-x-14 gap-y-10 md:grid-cols-2">
            {planned.map(({ name, slug, topics }) => (
              <div key={slug} className="border-t-2 border-accent pt-4">
                <h4 className="text-xl font-semibold">{name}</h4>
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
        </div>
      </section>
    </main>
  );
}

function JobMap({ path }: { path: (typeof jobs)[number] }) {
  return (
    <section id={path.slug} className="scroll-mt-4 border-b border-line">
      <div className={`${wide} py-14 lg:py-20`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">{path.name}</h2>
            <p className="mt-3 max-w-[60ch] text-lg text-muted">{path.about}</p>
            <p className="mt-2 text-muted">
              {slugsOf(path).length} lessons. {path.time}.
            </p>
          </div>
          <PathStart path={path.slug} lessons={slugsOf(path).map((slug) => lessonLinks[slug])} />
        </div>
        <div className="mt-10">
          <RoadMap href={`/paths/${path.slug}`} parts={path.parts} />
        </div>
      </div>
    </section>
  );
}
