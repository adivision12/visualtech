import { Breadcrumbs } from "@/components/breadcrumbs";
import { LessonSidebar } from "@/components/lesson-sidebar";
import { findLevel } from "@/lib/catalog";

// Shared by all lessons of a level, so the sidebar stays while you move between them.
export default async function LessonLayout({
  children,
  params,
}: LayoutProps<"/[subject]/[level]">) {
  const slugs = await params;
  const { subject, level } = findLevel(slugs.subject, slugs.level)!;
  const levelHref = `/${subject.slug}/${level.slug}`;
  const topics = level.topics.filter(({ lessons }) => lessons.some(({ slug }) => slug));

  return (
    <div className="flex flex-1">
      <LessonSidebar levelHref={levelHref} topics={topics} />
      <main className="min-w-0 flex-1 px-5 py-4 sm:px-8 md:py-6 lg:px-12">
        <Breadcrumbs
          links={[
            { name: subject.shortName, href: `/${subject.slug}` },
            { name: level.name, href: levelHref },
          ]}
        />
        {children}
      </main>
    </div>
  );
}
