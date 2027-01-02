import type { Metadata } from "next";
import { NextLesson } from "@/components/next-lesson";
import { FinishButton } from "@/components/progress";
import { ShareButton } from "@/components/share-button";
import { StructuredData } from "@/components/structured-data";
import { LessonContent } from "@/features/lesson-content";
import { findLesson, findLevel, lessonParams } from "@/lib/catalog";
import { pathsWith } from "@/lib/paths";
import { feedbackLink, pageMetadata, site } from "@/lib/site";

type LessonPageProps = PageProps<"/[subject]/[level]/[lesson]">;

export const dynamicParams = false;

export const generateStaticParams = lessonParams;

const seeIt: Record<string, string> = {
  dsa: "See it step by step, with code in JavaScript, Python, Java and C++.",
  javascript: "Predict what it prints, then see why, step by step.",
  "system-design": "See it step by step in a moving picture.",
};

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { subject, level, lesson } = await params;
  const { title, summary, path } = findLesson(subject, level, lesson);
  return pageMetadata({ title, description: `${summary} ${seeIt[subject]}`, path });
}

export default async function LessonPage({ params }: LessonPageProps) {
  const slugs = await params;
  const { next, path, ...lesson } = findLesson(slugs.subject, slugs.level, slugs.lesson);
  const feedback = feedbackLink(site, { title: lesson.title, path });
  const found = findLevel(slugs.subject, slugs.level)!;
  const urlOf = (to: string) => new URL(to, site.url).href;
  return (
    <>
      <StructuredData
        data={{
          "@graph": [
            {
              "@type": "LearningResource",
              name: lesson.title,
              description: lesson.summary,
              url: urlOf(path),
              learningResourceType: "Interactive visual lesson",
              educationalLevel: found.level.name,
              isAccessibleForFree: true,
              inLanguage: "en",
              provider: { "@type": "Organization", name: site.name, url: site.url },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { name: found.subject.name, item: urlOf(`/${found.subject.slug}`) },
                { name: found.level.name, item: urlOf(`/${found.subject.slug}/${found.level.slug}`) },
                { name: lesson.title },
              ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
            },
          ],
        }}
      />
      {/* The lesson has the first window for itself. What comes after it starts below. */}
      <div className="min-h-[calc(100svh-7rem)]">
        <LessonContent {...lesson} />
      </div>
      <div className="mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-line pt-6">
        <FinishButton slug={lesson.slug} />
        <NextLesson next={next} paths={pathsWith(lesson.slug)} />
      </div>
      <div className="mt-4 flex max-w-6xl flex-wrap items-center gap-x-8 text-muted">
        <ShareButton title={lesson.title} />
        <a href={feedback} className="inline-block py-2 underline underline-offset-4">
          Something wrong or unclear? Tell us
        </a>
      </div>
    </>
  );
}
