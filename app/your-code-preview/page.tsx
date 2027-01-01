import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTraceLesson } from "@/features/trace/find-lesson";
import { samples } from "@/features/your-code/samples";
import { Preview } from "./preview";

// Only for judging the drawings of "Your code" while developing. Delete this folder when the real
// tab exists: this page runs code without the closed-off frame of step 3.
export const metadata: Metadata = { title: "Preview of Your code", robots: { index: false } };

export default function PreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const shownCode = Object.fromEntries(Object.keys(samples).map((slug) => [slug, findTraceLesson(slug).code.join("\n")]));
  return <Preview shownCode={shownCode} />;
}
