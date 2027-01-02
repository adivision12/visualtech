"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { showPicture } from "@/lib/show-picture";

type LessonProps = {
  title: string;
  description: string;
  front: ReactNode; // what the lesson opens on
  frontName?: string;
  watch: ReactNode; // the automatic explanation
  tryIt?: ReactNode; // the learner's own input, where that makes sense
};

type View = "front" | "watch" | "try";

// Every lesson opens on its front page. The other two views live in the URL, so
// the browser's back button works and each one can be shared as a link.
export function Lesson(props: LessonProps) {
  return (
    // The URL is unknown when the page is built, so the front shows first.
    <Suspense fallback={<LessonContent {...props} view="front" />}>
      <LessonFromUrl {...props} />
    </Suspense>
  );
}

function LessonFromUrl(props: LessonProps) {
  const requested = useSearchParams().get("view");
  const view = requested === "watch" || (requested === "try" && props.tryIt) ? requested : "front";
  return <LessonContent {...props} view={view} />;
}

function LessonContent({
  title,
  description,
  front,
  frontName,
  watch,
  tryIt,
  view,
}: LessonProps & { view: View }) {
  const path = usePathname();
  // On a phone there is only room for the short names.
  const views: { name: View; href: string; label: string; short?: string }[] = [
    { name: "front", href: "", label: frontName ?? (tryIt ? "Algorithm" : "Overview") },
    { name: "watch", href: "?view=watch", label: "Understand visually", short: "Watch" },
    ...(tryIt ? [{ name: "try" as const, href: "?view=try", label: "Try it yourself", short: "Try it" }] : []),
  ];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownView = useRef(view);
  const lessonRef = useRef<HTMLDivElement>(null);

  // The clicked link disappears with its view, so give keyboard focus a new home.
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    headingRef.current?.focus({ preventScroll: true });
    if (view !== "watch") return;
    // The lesson starts to play, so bring its picture into view. Two frames later it has its height,
    // and Next.js has done its own scrolling.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => lessonRef.current && showPicture(lessonRef.current));
    });
    return () => cancelAnimationFrame(frame);
  }, [view]);

  return (
    <div ref={lessonRef} className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold outline-none">
          {title}
        </h1>
        <nav aria-label="Ways to learn" className="flex rounded-xl bg-soft p-1 max-sm:w-full">
          {views.map(({ name, href, label, short }) => (
            <Link
              key={name}
              href={`${path}${href}`}
              aria-current={name === view ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-lg px-3 font-medium whitespace-nowrap max-sm:flex-1 sm:px-4 ${
                name === view
                  ? "bg-surface ring-1 ring-line"
                  : name === "watch"
                    ? "bg-accent text-on-accent hover:bg-accent-strong"
                    : "text-muted hover:text-ink"
              }`}
            >
              {short && <span className="sm:hidden">{short}</span>}
              <span className={short && "max-sm:hidden"}>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
      {view === "front" && <p className="mt-4 max-w-[60ch] text-lg text-muted">{description}</p>}

      {view === "front" && front}
      {/* The player fills the window, also when its picture is small. */}
      {view === "watch" && <div className="xl:[--player-room:min(100svh_-_12.5rem,54rem)]">{watch}</div>}
      {view === "try" && tryIt}
    </div>
  );
}
