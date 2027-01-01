import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PathBar, PathMap, PathStart } from "@/components/path-progress";
import { findPath, lessonLinks, paths, slugsOf } from "@/lib/paths";
import { pageMetadata } from "@/lib/site";

export const dynamicParams = false;

export const generateStaticParams = () => paths.map(({ slug }) => ({ path: slug }));

export async function generateMetadata({ params }: PageProps<"/paths/[path]">): Promise<Metadata> {
  const { slug, name, about } = findPath((await params).path)!;
  return pageMetadata({ title: name, description: about, path: `/paths/${slug}` });
}

export default async function PathPage({ params }: PageProps<"/paths/[path]">) {
  const path = findPath((await params).path)!;
  const lessons = slugsOf(path).map((slug) => lessonLinks[slug]);
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-6 sm:px-8 sm:py-10">
      <Breadcrumbs links={[{ name: "Learning paths", href: "/paths" }]} />
      <h1 className="text-5xl font-bold text-balance sm:text-6xl">{path.name}</h1>
      <p className="mt-4 max-w-[60ch] text-xl text-muted">{path.about}</p>
      <div className="mt-8 rounded-3xl bg-surface p-6">
        <p className="text-lg">
          <strong>For you if:</strong> {path.forWhom}
        </p>
        <p className="mt-1 mb-5 text-lg">
          <strong>Time:</strong> {path.time}
        </p>
        <PathBar lessons={lessons} />
        <div className="mt-6">
          <PathStart path={path.slug} lessons={lessons} />
        </div>
      </div>
      <PathMap path={path.slug} lessons={lessons} parts={path.parts} />
    </main>
  );
}
