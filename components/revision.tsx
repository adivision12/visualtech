"use client";

import Link from "next/link";
import type { LessonLink } from "@/lib/paths";
import { planRevision, revise, useFinished, useToday } from "@/lib/progress";

const inDays = (days: number) => (days === 1 ? "tomorrow" : `in ${days} days`);
const ago = (last: number, today: number) => {
  const days = today - last;
  if (last === 0) return "Finished some time ago";
  return days === 0 ? "Seen today" : days === 1 ? "Last seen yesterday" : `Last seen ${days} days ago`;
};

// A few each day is enough. The rest stays for the next time.
const MOST = 5;

export function Revision({ lessons }: { lessons: Record<string, LessonLink> }) {
  const finished = useFinished();
  const day = useToday();
  if (day === undefined) return <p className="mt-10 text-lg text-muted">Looking at your finished lessons…</p>;

  const known = new Map([...finished].filter(([slug]) => slug in lessons));
  const { today, later } = planRevision(known, day);
  if (known.size === 0) {
    return (
      <Note title="Nothing here yet">
        Finish a lesson and press &quot;Mark as finished&quot; at its end. Tomorrow it comes back here.
      </Note>
    );
  }
  return (
    <>
      {today.length === 0 ? (
        <Note title="All done for today">
          {later.length > 0 ? `The next one is ${lessons[later[0].slug].title}, ${inDays(later[0].due - day)}.` : "You have revised every finished lesson four times."}
        </Note>
      ) : (
        <section className="mt-10">
          <h2 className="text-3xl font-bold">
            Today: {today.length} {today.length === 1 ? "lesson" : "lessons"}
          </h2>
          <ul className="mt-5 space-y-4">
            {today.slice(0, MOST).map(({ slug, last }) => (
              <li key={slug} className="grid gap-x-8 gap-y-4 rounded-2xl bg-surface p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div>
                  <Link href={lessons[slug].href} className="text-xl font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent">
                    {lessons[slug].title}
                  </Link>
                  <p className="mt-1">{lessons[slug].summary}</p>
                  <p className="mt-1 text-muted">
                    {lessons[slug].place}. {ago(last, day)}.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => revise(slug, true)} aria-label={`I remember ${lessons[slug].title}`} className="button button-main">
                    I remember it
                  </button>
                  <button type="button" onClick={() => revise(slug, false)} aria-label={`Show ${lessons[slug].title} again tomorrow`} className="button">
                    Again tomorrow
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {today.length > MOST && <p className="mt-4 text-muted">{today.length - MOST} more will follow when these are done.</p>}
        </section>
      )}
      {later.length > 0 && (
        <section className="mt-12">
          <h2 className="text-3xl font-bold">Coming back later</h2>
          <ul className="mt-4 divide-y-2 divide-line">
            {later.map(({ slug, due }) => (
              <li key={slug} className="flex justify-between gap-4 py-3 text-lg">
                <Link href={lessons[slug].href} className="font-medium underline-offset-4 hover:underline">
                  {lessons[slug].title}
                </Link>
                <span className="shrink-0 text-muted">{inDays(due - day)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 rounded-2xl bg-surface p-6">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-lg text-muted">{children}</p>
      <Link href="/paths" className="button mt-5">
        Choose a path
      </Link>
    </section>
  );
}

// How many lessons wait today, for the menu.
export function DueCount() {
  const finished = useFinished();
  const day = useToday();
  const count = day === undefined ? 0 : planRevision(finished, day).today.length;
  if (count === 0) return null;
  return (
    <span className="ml-1.5 inline-flex min-w-6 items-center justify-center rounded-full bg-active px-1.5 text-sm font-bold text-on-piece">
      {count}
      <span className="sr-only"> to revise today</span>
    </span>
  );
}
