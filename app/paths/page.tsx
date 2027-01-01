import Link from "next/link";
import { PathBar } from "@/components/path-progress";
import { lessonLinks, paths, slugsOf } from "@/lib/paths";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Learning paths",
  description: "A clear order of visual lessons for one goal: DSA from zero, coding interview, frontend interview or system design.",
  path: "/paths",
});

export default function PathsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-5xl font-bold text-balance sm:text-6xl">Learning paths</h1>
      <p className="mt-4 max-w-[60ch] text-xl text-muted">
        Not sure where to start? Pick a goal. Each path is a clear order of lessons, and remembers where you are.
      </p>
      <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {paths.map((path) => (
          <li key={path.slug}>
            <Link href={`/paths/${path.slug}`} className="group flex h-full flex-col rounded-3xl bg-surface p-6 sm:p-8">
              <h2 className="text-3xl font-bold decoration-active decoration-4 underline-offset-6 group-hover:underline">{path.name}</h2>
              <p className="mt-2 text-lg">{path.about}</p>
              <p className="mt-3 text-muted">{path.forWhom}</p>
              <p className="mt-3 mb-6 text-muted">{path.time}</p>
              <div className="mt-auto">
                <PathBar lessons={slugsOf(path).map((slug) => lessonLinks[slug])} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-14 rounded-3xl bg-soft p-6 sm:p-8">
        <h2 className="text-3xl font-bold">Do not forget what you learned</h2>
        <p className="mt-2 max-w-[60ch] text-lg">Finished lessons come back after 1, 3, 7 and 21 days, just before you forget them.</p>
        <Link href="/revise" className="button mt-5 bg-surface">
          Revise today
        </Link>
      </section>
    </main>
  );
}
