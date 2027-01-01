import type { Metadata } from "next";
import Link from "next/link";
import { createDemos } from "@/features/home/demos";
import { HeroDemo } from "@/features/home/hero-demo";
import { LessonPicture } from "@/features/lesson-picture";
import { readyLessons, subjects } from "@/lib/catalog";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const pictures: Record<string, string[]> = {
  dsa: ["trapping-rain-water", "tower-of-hanoi"],
  javascript: ["event-loop", "closures"],
  "system-design": ["load-balancer", "message-queue"],
};

export default function Home() {
  return (
    <main className="flex-1">
      <section className="stage-floor">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 py-12 sm:px-8 lg:min-h-[42rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h1 className="text-5xl leading-[1.02] font-bold text-balance sm:text-7xl">
              See how code thinks, one step at a time
            </h1>
            <p className="mt-6 max-w-[42ch] text-xl leading-relaxed text-stage-muted">
              Watch the values move, and read why each step happens. For algorithms, for
              JavaScript, and for the systems behind large apps.
            </p>
            <nav aria-label="Subjects" className="mt-9 flex flex-wrap gap-4">
              <Link href="/dsa" className="button button-main max-sm:w-full">
                Learn algorithms
              </Link>
              <Link href="/javascript" className="button max-sm:w-full border-stage-line! hover:bg-stage-deep!">
                Learn JavaScript
              </Link>
              <Link href="/system-design" className="button max-sm:w-full border-stage-line! hover:bg-stage-deep!">
                Learn system design
              </Link>
            </nav>
          </div>
          <HeroDemo demos={createDemos()} />
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-x-14 gap-y-14 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-3 lg:gap-x-10">
        {subjects.map((subject) => (
          <section key={subject.slug}>
            <div className="grid grid-cols-1 overflow-clip rounded-3xl sm:max-lg:grid-cols-2 max-sm:*:nth-2:hidden lg:*:nth-2:hidden">
              {pictures[subject.slug].map((slug) => (
                <LessonPicture key={slug} slug={slug} />
              ))}
            </div>
            <h2 className="mt-6 text-3xl font-bold sm:text-4xl">{subject.name}</h2>
            <p className="mt-2 max-w-[50ch] text-lg text-muted">{subject.about}</p>
            <ul className="mt-4">
              {subject.levels.map((level) => {
                const count = readyLessons(level).length;
                return (
                  <li key={level.slug} className="border-t-2 border-line">
                    <Link
                      href={`/${subject.slug}/${level.slug}`}
                      className="flex items-baseline justify-between gap-4 rounded-lg px-1 py-3.5 text-lg hover:bg-soft"
                    >
                      <span className="font-semibold">{level.name}</span>
                      <span className="text-muted">{count ? `${count} ${count === 1 ? "lesson" : "lessons"}` : "Coming soon"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
