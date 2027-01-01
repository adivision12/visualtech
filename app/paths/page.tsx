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
    <main className="flex-1">
      <section className="border-b border-line bg-soft">
        <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <div>
            <h1 className="text-4xl font-semibold sm:text-5xl">Learning paths</h1>
            <p className="mt-4 max-w-[52ch] text-lg text-muted">
              Not sure where to start? Pick a goal. Each path is a clear order of lessons, and remembers where you are.
            </p>
          </div>
        </div>
      </section>
      <div className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 sm:px-8">
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {paths.map((path) => (
          <li key={path.slug}>
            <Link href={`/paths/${path.slug}`} className="card flex h-full flex-col p-6 sm:p-7">
              <h2 className="text-2xl font-semibold">{path.name}</h2>
              <p className="mt-2">{path.about}</p>
              <p className="mt-3 text-muted">{path.forWhom}</p>
              <p className="mt-3 mb-6 text-sm text-muted">{path.time}</p>
              <div className="mt-auto">
                <PathBar lessons={slugsOf(path).map((slug) => lessonLinks[slug])} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-14 rounded-xl bg-soft p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Do not forget what you learned</h2>
        <p className="mt-2 max-w-[60ch] text-muted">Finished lessons come back after 1, 3, 7 and 21 days, just before you forget them.</p>
        <Link href="/revise" className="button mt-5">
          Revise today
        </Link>
      </section>
      </div>
    </main>
  );
}
