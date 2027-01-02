import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { idOf, JumpLinks } from "@/components/jump-links";
import { PathBar } from "@/components/path-progress";
import { ContinueLink, FinishedTick } from "@/components/progress";
import { LessonPicture } from "@/features/lesson-picture";
import { findLevel, levelParams, readyLessons, type Topic } from "@/lib/catalog";
import { lessonLinks } from "@/lib/paths";
import { pageMetadata } from "@/lib/site";

export const dynamicParams = false;

export const generateStaticParams = levelParams;

export async function generateMetadata({
  params,
}: PageProps<"/[subject]/[level]">): Promise<Metadata> {
  const { subject, level } = await params;
  const found = findLevel(subject, level)!;
  return pageMetadata({
    title: `${found.level.name}: ${found.subject.name}`,
    description: found.level.about,
    path: `/${subject}/${level}`,
  });
}

const wide = "mx-auto w-full max-w-7xl px-5 sm:px-8";

export default async function LevelPage({ params }: PageProps<"/[subject]/[level]">) {
  const slugs = await params;
  const { subject, level } = findLevel(slugs.subject, slugs.level)!;
  const lessons = readyLessons(level).map(({ slug }) => lessonLinks[slug!]);
  const levelHref = `/${subject.slug}/${level.slug}`;
  const [first, ...others] = level.topics;

  return (
    <main className="flex-1">
      {/* The head and the first topic fill the first window. */}
      <div className="first-window flex flex-col">
        <header className="border-b border-line bg-soft">
          <div className={`${wide} grid grid-cols-1 items-end gap-x-14 gap-y-8 pt-5 pb-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]`}>
            <div>
              <Breadcrumbs links={[{ name: subject.name, href: `/${subject.slug}` }]} />
              <h1 className="text-4xl font-semibold sm:text-5xl">{level.name}</h1>
              <p className="mt-4 max-w-[55ch] text-lg text-muted">{level.about}</p>
            </div>
            <div className="card p-5">
              <PathBar lessons={lessons} />
              <div className="mt-4">
                <ContinueLink lessons={lessons} startHref={lessons[0].href} startLabel={`Start: ${lessons[0].title}`} />
              </div>
            </div>
          </div>
        </header>

        <JumpLinks
          label="Topics"
          className={wide}
          links={level.topics.map(({ name, lessons }) => ({ name, href: `#${idOf(name)}`, note: lessons.some(({ slug }) => slug) ? lessons.length : "soon" }))}
        />

        <div className={`${wide} flex flex-1 flex-col justify-center`}>
          <TopicSection topic={first} levelHref={levelHref} />
        </div>
      </div>

      <div className={`${wide} pb-20`}>
        {others.map((topic) => (
          <TopicSection key={topic.name} topic={topic} levelHref={levelHref} />
        ))}
      </div>
    </main>
  );
}

function TopicSection({ topic, levelHref }: { topic: Topic; levelHref: string }) {
  return (
    <section id={idOf(topic.name)} className="scroll-mt-2 py-7">
      <h2 className="text-2xl font-semibold">{topic.name}</h2>
      <p className="mt-1 mb-5 text-muted">{topic.about}</p>
      {topic.lessons.some(({ slug }) => slug) ? <ReadyLessons topic={topic} levelHref={levelHref} /> : <PlannedLessons topic={topic} />}
    </section>
  );
}

function ReadyLessons({ topic, levelHref }: { topic: Topic; levelHref: string }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {topic.lessons.map(({ slug, title, summary }) => (
        <li key={title}>
          <Link
            href={`${levelHref}/${slug}`}
            className="card flex h-full flex-col overflow-clip outline-offset-4"
          >
            {slug && <LessonPicture slug={slug} />}
            <span className="flex justify-between gap-3 px-4 pt-4 font-semibold">
              <span>{title}</span>
              {slug && <FinishedTick slug={slug} />}
            </span>
            <span className="mt-1 block px-4 pb-4 text-sm text-muted">{summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PlannedLessons({ topic }: { topic: Topic }) {
  return (
    <div className="rounded-xl border border-dashed border-line px-5 py-4">
      <p className="font-semibold">
        Coming soon
      </p>
      <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {topic.lessons.map(({ title, summary }) => (
          <li key={title}>
            {title}
            {summary && <span className="block text-muted">{summary}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
