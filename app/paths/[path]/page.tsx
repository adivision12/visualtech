import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FirstWindow } from "@/components/first-window";
import { PathBar, PathMap, PathParts, PathStart } from "@/components/path-progress";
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
    <main className="flex-1">
      <FirstWindow>
        <div>
          <Breadcrumbs links={[{ name: "Learning paths", href: "/paths" }]} />
          <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl">{path.name}</h1>
          <p className="mt-4 max-w-[46ch] text-lg text-muted">{path.about}</p>
          <p className="mt-5 max-w-[56ch]">
            <strong className="font-semibold">For you if:</strong> {path.forWhom}
          </p>
          <p className="mt-1 mb-6">
            <strong className="font-semibold">Time:</strong> {path.time}
          </p>
          <PathBar lessons={lessons} />
          <div className="mt-6">
            <PathStart path={path.slug} lessons={lessons} />
          </div>
        </div>
        <PathParts parts={path.parts} />
      </FirstWindow>
      <div className="mx-auto w-full max-w-4xl px-5 pb-20 sm:px-8">
        <PathMap path={path.slug} lessons={lessons} parts={path.parts} />
      </div>
    </main>
  );
}
