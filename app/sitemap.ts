import type { MetadataRoute } from "next";
import { readyLessons, subjects } from "@/lib/catalog";
import { interviewSubjects } from "@/lib/interview";
import { paths as learningPaths } from "@/lib/paths";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = subjects.flatMap(({ slug, levels }) => [
    `/${slug}`,
    ...levels.flatMap((level) => [
      `/${slug}/${level.slug}`,
      ...readyLessons(level).map((lesson) => `/${slug}/${level.slug}/${lesson.slug}`),
    ]),
  ]);
  return ["/", "/about", "/roadmap", "/privacy", "/paths", "/revise", ...learningPaths.map(({ slug }) => `/paths/${slug}`), ...interviewSubjects.map(({ slug }) => `/${slug}/interview`), ...paths].map((path) => ({ url: new URL(path, site.url).href }));
}
