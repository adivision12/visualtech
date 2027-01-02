import { JsPage } from "./javascript/js-page";
import { isJsLesson } from "./javascript/lessons";
import { LinkedListPage } from "./linked-list/linked-list-page";
import { BinarySearchPage } from "./searching/search-page";
import { sortAlgorithms, type SortSlug } from "./sorting/algorithms";
import { SortingPage } from "./sorting/sorting-page";
import { StructurePage } from "./stack-queue/structure-page";
import { findSystemLesson } from "./system/lessons";
import { SystemPage } from "./system/system-page";
import { isTour } from "./tour/lessons";
import { TourPage } from "./tour/tour-page";
import { isTraceLesson } from "./trace/find-lesson";
import { TracePage } from "./trace/trace-page";

type LessonContentProps = { slug: string; title: string; summary: string };

// Finds the right kind of page for a lesson in the catalog.
export function LessonContent({ slug, title, summary }: LessonContentProps) {
  const system = findSystemLesson(slug);
  if (system) return <SystemPage title={title} description={summary} lesson={system} />;
  if (isTour(slug)) return <TourPage {...{ slug, title, summary }} />;
  if (isJsLesson(slug)) return <JsPage {...{ slug, title, summary }} />;
  if (isTraceLesson(slug)) return <TracePage {...{ slug, title, summary }} />;
  if (slug in sortAlgorithms) return <SortingPage slug={slug as SortSlug} {...{ title, summary }} />;
  if (slug === "stack" || slug === "queue") return <StructurePage name={slug} {...{ title, summary }} />;
  if (slug === "binary-search") return <BinarySearchPage {...{ title, summary }} />;
  if (slug === "linked-list") return <LinkedListPage {...{ title, summary }} />;
  // Stops the build, so a listed lesson can never be missing its content.
  throw new Error(`"${slug}" is in the catalog, but no feature has content for it.`);
}
