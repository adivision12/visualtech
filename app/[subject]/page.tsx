import type { Metadata } from "next";
import Link from "next/link";
import { LevelProgress } from "@/components/progress";
import { LessonPicture } from "@/features/lesson-picture";
import { findSubject, readyLessons, subjects } from "@/lib/catalog";
import { pageMetadata } from "@/lib/site";

// The catalog knows every address, so any other one is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return subjects.map(({ slug }) => ({ subject: slug }));
}

export async function generateMetadata({ params }: PageProps<"/[subject]">): Promise<Metadata> {
  const { name, about } = findSubject((await params).subject)!;
  return pageMetadata({ title: name, description: about, path: `/${(await params).subject}` });
}

export default async function SubjectPage({ params }: PageProps<"/[subject]">) {
  const subject = findSubject((await params).subject)!;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-5xl font-bold text-balance sm:text-6xl">{subject.name}</h1>
      <p className="mt-4 max-w-[60ch] text-xl text-muted">{subject.about}</p>

      <ol className="mt-10 flex flex-col gap-8">
        {subject.levels.map((level) => {
          const ready = readyLessons(level).flatMap(({ slug }) => slug ?? []);
          // Three from different parts of the level, to show what it is about.
          const pictures = [0.1, 0.45, 0.8].map((part) => ready[Math.floor(ready.length * part)]);
          return (
            <li key={level.slug}>
              <Link
                href={`/${subject.slug}/${level.slug}`}
                className="group block overflow-clip rounded-3xl bg-surface outline-offset-4"
              >
                {ready.length > 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 [&>*:nth-child(n+2)]:max-sm:hidden [&>*:nth-child(3)]:max-lg:hidden">
                    {pictures.map((slug) => (
                      <LessonPicture key={slug} slug={slug} />
                    ))}
                  </div>
                )}
                <div className="grid gap-x-10 gap-y-3 px-6 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                  <div>
                    <h2 className="text-3xl font-bold decoration-active decoration-4 underline-offset-6 group-hover:underline">
                      {level.name}
                    </h2>
                    <p className="mt-2 text-lg">{level.about}</p>
                  </div>
                  <div className="lg:pt-1.5">
                    <p className="font-semibold">
                      {ready.length ? <LevelProgress slugs={ready} /> : "Coming soon"}
                    </p>
                    <p className="mt-1 text-muted">
                      {level.topics.map(({ name }) => name).join(", ")}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
