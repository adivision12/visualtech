import type { Metadata } from "next";
import Link from "next/link";
import { FinishButton } from "@/components/progress";
import { LessonContent } from "@/features/lesson-content";
import { findLesson, lessonParams } from "@/lib/catalog";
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
  return (
    <>
      <LessonContent {...lesson} />
      <div className="mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-line pt-6">
        <FinishButton slug={lesson.slug} />
        {next && (
          <p className="sm:text-lg">
            Next:{" "}
            <Link href={next.href} className="inline-block py-2 font-medium underline underline-offset-4">
              {next.title}
            </Link>
          </p>
        )}
      </div>
      {feedback && (
        <p className="mt-4 text-muted">
          <a href={feedback} className="inline-block py-2 underline underline-offset-4">
            Something wrong or unclear? Tell us
          </a>
        </p>
      )}
    </>
  );
}
