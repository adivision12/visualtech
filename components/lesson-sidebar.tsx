"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Topic } from "@/lib/catalog";
import { FinishedTick, LevelProgress } from "./progress";

type LessonSidebarProps = { levelHref: string; topics: Topic[] };

// The lessons of one level. Hidden on phones, where the breadcrumb leads back.
export function LessonSidebar({ levelHref, topics }: LessonSidebarProps) {
  const pathname = usePathname();
  const sidebarRef = useRef<HTMLElement>(null);

  // The list can be longer than the screen, so bring the open lesson into view.
  useEffect(() => {
    const sidebar = sidebarRef.current;
    const current = sidebar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!sidebar || !current) return;
    const box = sidebar.getBoundingClientRect();
    const link = current.getBoundingClientRect();
    if (link.top < box.top || link.bottom > box.bottom) {
      sidebar.scrollTop += link.top - box.top - box.height / 3;
    }
  }, [pathname]);

  return (
    <nav
      ref={sidebarRef}
      aria-label="Lessons"
      className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto overscroll-contain border-r border-line bg-surface px-4 py-7 md:flex"
    >
      <p className="px-3 font-semibold">
        <LevelProgress slugs={topics.flatMap(({ lessons }) => lessons.flatMap(({ slug }) => slug ?? []))} />
      </p>
      {topics.map(({ name, lessons }) => (
        <div key={name}>
          <h2 className="px-3 font-semibold">{name}</h2>
          <ul className="mt-1">
            {lessons.map(({ slug, title }) => (
              <li key={title}>
                <Link
                  href={`${levelHref}/${slug}`}
                  aria-current={pathname === `${levelHref}/${slug}` ? "page" : undefined}
                  className="flex justify-between gap-2 rounded-lg px-3 py-1.5 text-muted hover:bg-soft hover:text-ink aria-[current=page]:bg-tint aria-[current=page]:font-medium aria-[current=page]:text-accent"
                >
                  {title}
                  {slug && <FinishedTick slug={slug} />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
