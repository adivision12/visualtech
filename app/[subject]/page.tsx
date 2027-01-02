import type { Metadata } from "next";
import Link from "next/link";
import { FirstWindow } from "@/components/first-window";
import { ContinueLink, LevelProgress } from "@/components/progress";
import { QuestionsList } from "@/components/questions-list";
import { StructuredData } from "@/components/structured-data";
import { SubjectIcon } from "@/components/subject-icon";
import { LiveShow } from "@/features/home/live-show";
import { createShows, showsOf } from "@/features/home/shows";
import { LessonPicture } from "@/features/lesson-picture";
import { findSubject, readyLessons, subjects, type Level } from "@/lib/catalog";
import { interviewOf, interviewSubjects } from "@/lib/interview";
import { landings } from "@/lib/landing";
import { lessonLinks } from "@/lib/paths";
import { pageMetadata, site } from "@/lib/site";

// The catalog knows every address, so any other one is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return subjects.map(({ slug }) => ({ subject: slug }));
}

export async function generateMetadata({ params }: PageProps<"/[subject]">): Promise<Metadata> {
  const { slug, name, levels } = findSubject((await params).subject)!;
  const count = levels.flatMap(readyLessons).length;
  return pageMetadata({ title: name, description: `${count} free visual lessons. ${landings[slug].promise}`, path: `/${slug}` });
}

const wide = "mx-auto w-full max-w-7xl px-5 sm:px-8";

export default async function SubjectPage({ params }: PageProps<"/[subject]">) {
  const subject = findSubject((await params).subject)!;
  const { promise, start, why, aiTitle, ai, gives, forYou, notYet, questions } = landings[subject.slug];
  const shows = showsOf[subject.slug];
  const lessons = subject.levels.flatMap(readyLessons).map(({ slug }) => lessonLinks[slug!]);
  const interviewCount = interviewSubjects.includes(subject) ? interviewOf(subject).flatMap(({ lessons }) => lessons.flatMap(({ questions }) => questions)).length : 0;

  return (
    <main className="flex-1">
      <StructuredData
        data={{
          "@type": "Course",
          name: `${subject.name}, visually`,
          description: subject.about,
          url: new URL(`/${subject.slug}`, site.url).href,
          provider: { "@type": "Organization", name: site.name, url: site.url },
        }}
      />

      <FirstWindow>
        <div>
          <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl xl:text-6xl">{subject.name}</h1>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted">{promise}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ContinueLink lessons={lessons} startHref={start.href} startLabel={start.label} />
            <a href="#lessons" className="button">
              See {lessons.length} lessons
            </a>
          </div>
        </div>
        <LiveShow shows={createShows(shows)} hrefs={Object.fromEntries(shows.map((slug) => [slug, lessonLinks[slug].href]))} />
      </FirstWindow>

      <section id="lessons" className={`${wide} scroll-mt-4 pt-16 lg:pt-24`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">Your way through</h2>
        <p className="mt-4 max-w-[60ch] text-lg text-muted">{["", "One level", "Two levels", "Three levels"][subject.levels.length]}. Start where you feel at home, every lesson is open.</p>
        <ol className="mt-8 space-y-5">
          {subject.levels.map((level, i) => (
            <LevelRow key={level.slug} level={level} number={i + 1} href={`/${subject.slug}/${level.slug}`} />
          ))}
        </ol>
        {interviewCount > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-xl bg-tint p-6 sm:p-8">
            <div>
              <h3 className="text-xl font-semibold">{interviewCount} interview questions</h3>
              <p className="mt-1 max-w-[56ch] text-muted">With short answers, and a practice mode that asks you one at a time.</p>
            </div>
            <Link href={`/${subject.slug}/interview`} className="button button-main">
              Practise for an interview
            </Link>
          </div>
        )}
      </section>

      <section className={`${wide} grid grid-cols-1 gap-x-14 gap-y-8 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-24`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">Why learn this?</h2>
        <dl className="divide-y divide-line border-y border-line">
          {why.map(({ title, text }) => (
            <div key={title} className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
              <dt className="text-lg font-semibold">{title}</dt>
              <dd className="text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="stage-floor">
        <div className={`${wide} grid grid-cols-1 gap-x-14 gap-y-5 py-14 lg:grid-cols-2 lg:py-20`}>
          <h2 className="max-w-[20ch] text-3xl font-semibold sm:text-4xl">{aiTitle}</h2>
          <p className="max-w-[65ch] text-lg leading-relaxed text-stage-muted">{ai}</p>
        </div>
      </section>

      <section className={`${wide} py-16 lg:py-24`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">What every lesson gives you</h2>
        <ul className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {gives.map(({ title, text }) => (
            <li key={title} className="border-t-2 border-accent pt-4">
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-1 max-w-[46ch] text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-soft">
        <div className={`${wide} grid grid-cols-1 gap-x-14 gap-y-8 py-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:py-24`}>
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">This is for you if</h2>
            <ul className="mt-6 space-y-3 text-lg">
              {forYou.map((text) => (
                <li key={text} className="flex gap-3">
                  <span aria-hidden="true" className="font-bold text-accent">
                    ✓
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="card self-end p-6">
            <h3 className="text-lg font-semibold">Not yet, if</h3>
            <p className="mt-2 text-muted">{notYet}</p>
          </div>
        </div>
      </section>

      <QuestionsList items={questions} />

      <nav aria-labelledby="others" className={`${wide} pb-20`}>
        <h2 id="others" className="text-3xl font-semibold sm:text-4xl">
          Other subjects
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {subjects
            .filter((other) => other !== subject)
            .map((other) => (
              <Link key={other.slug} href={`/${other.slug}`} className="card flex items-start gap-4 p-5">
                <SubjectIcon slug={other.slug} />
                <span>
                  <span className="block text-lg font-semibold">{other.name}</span>
                  <span className="mt-1 block text-muted">{other.about}</span>
                </span>
              </Link>
            ))}
        </div>
      </nav>
    </main>
  );
}

function LevelRow({ level, number, href }: { level: Level; number: number; href: string }) {
  const ready = readyLessons(level).flatMap(({ slug }) => slug ?? []);
  // Two from different parts of the level, to show what it is about.
  const pictures = [0.15, 0.7].map((part) => ready[Math.floor(ready.length * part)]);
  return (
    <li className="card relative grid grid-cols-1 overflow-clip lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="p-6 sm:p-8">
        <h3 className="flex items-center gap-3 text-2xl font-semibold">
          <span aria-hidden="true" className="number text-base tracking-normal">
            {number}
          </span>
          <Link href={href} className="cover">
            {level.name}
          </Link>
        </h3>
        <p className="mt-4">{level.about}</p>
        <p className="mt-3 text-sm text-muted">{level.topics.map(({ name }) => name).join(", ")}</p>
        <p className="mt-5 font-medium">
          <LevelProgress slugs={ready} />
        </p>
      </div>
      <div className="stage-floor grid grid-cols-1 content-center sm:grid-cols-2 max-sm:*:nth-2:hidden">
        {pictures.map((slug) => (
          <LessonPicture key={slug} slug={slug} />
        ))}
      </div>
    </li>
  );
}
