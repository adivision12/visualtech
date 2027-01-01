import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FinishedTick, LevelProgress } from "@/components/progress";
import { LessonPicture } from "@/features/lesson-picture";
import { findLevel, levelParams, readyLessons, type Topic } from "@/lib/catalog";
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

export default async function LevelPage({ params }: PageProps<"/[subject]/[level]">) {
  const slugs = await params;
  const { subject, level } = findLevel(slugs.subject, slugs.level)!;
  const ready = readyLessons(level).flatMap(({ slug }) => slug ?? []);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <Breadcrumbs links={[{ name: subject.name, href: `/${subject.slug}` }]} />
      <h1 className="text-5xl font-bold text-balance sm:text-6xl">{level.name}</h1>
      <p className="mt-4 max-w-[60ch] text-xl text-muted">{level.about}</p>
      {ready.length > 0 && (
        <p className="mt-3 font-semibold">
          <LevelProgress slugs={ready} />
        </p>
      )}

      {level.topics.map((topic) => (
        <section
          key={topic.name}
          className="mt-14"
        >
          <h2 className="text-3xl font-bold">{topic.name}</h2>
          <p className="mt-1 mb-5 text-lg text-muted">{topic.about}</p>
          {topic.lessons.some(({ slug }) => slug) ? (
            <ReadyLessons topic={topic} levelHref={`/${subject.slug}/${level.slug}`} />
          ) : (
            <PlannedLessons topic={topic} />
          )}
        </section>
      ))}
    </main>
  );
}

function ReadyLessons({ topic, levelHref }: { topic: Topic; levelHref: string }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {topic.lessons.map(({ slug, title, summary }) => (
        <li key={title}>
          <Link
            href={`${levelHref}/${slug}`}
            className="group flex h-full flex-col overflow-clip rounded-2xl bg-surface outline-offset-4"
          >
            {slug && <LessonPicture slug={slug} />}
            <span className="flex justify-between gap-3 px-5 pt-4 text-xl font-semibold">
              <span className="decoration-active decoration-3 underline-offset-4 group-hover:underline">{title}</span>
              {slug && <FinishedTick slug={slug} />}
            </span>
            <span className="mt-1 block px-5 pb-5 text-muted">{summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PlannedLessons({ topic }: { topic: Topic }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line px-5 py-4">
      <p className="font-semibold">Coming soon</p>
      <ul className="mt-2 grid gap-x-8 gap-y-2 sm:grid-cols-2">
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
