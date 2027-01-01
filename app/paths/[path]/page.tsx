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
    <main className="flex-1">
      <header className="border-b border-line bg-soft">
        <div className="mx-auto w-full max-w-4xl px-5 pt-5 pb-10 sm:px-8">
          <div>
            <Breadcrumbs links={[{ name: "Learning paths", href: "/paths" }]} />
            <h1 className="text-4xl font-semibold sm:text-5xl">{path.name}</h1>
            <p className="mt-4 max-w-[52ch] text-lg text-muted">{path.about}</p>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-4xl px-5 pb-20 sm:px-8">
      <div className="card mt-8 p-6">
        <p>
          <strong className="font-semibold">For you if:</strong> {path.forWhom}
        </p>
        <p className="mt-1 mb-5">
          <strong className="font-semibold">Time:</strong> {path.time}
        </p>
        <PathBar lessons={lessons} />
        <div className="mt-6">
          <PathStart path={path.slug} lessons={lessons} />
        </div>
      </div>
      <PathMap path={path.slug} lessons={lessons} parts={path.parts} />
      </div>
    </main>
  );
}
