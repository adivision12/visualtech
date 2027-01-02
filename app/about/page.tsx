import Link from "next/link";
import { readyLessons, subjects } from "@/lib/catalog";
import { feedbackLink, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description: "Why VisualTech exists, how it is built, and how the lessons are checked.",
  path: "/about",
});

const sections = [
  {
    title: "The problem",
    text: "Code and system design are hard to learn from text alone. You read that a pointer moves or that a queue fills up, and you have to imagine the rest. Videos show it, but they play while your mind is somewhere else.",
  },
  {
    title: "The idea",
    text: "Show it, and ask. Every lesson plays step by step and says why each step happens. Before the important steps it stops, and you answer first. In the algorithm lessons you can also enter your own input, and in the JavaScript lessons you can change the program.",
  },
  {
    title: "How the lessons are checked",
    text: "Each algorithm is shown in JavaScript, Python, Java and C++. Tests run all four versions with many inputs and compare the answers. The animation has to give the same answer too. The programs of the JavaScript, React and Node.js lessons are run for real, and the lesson has to show the same output and the same screen. For Next.js, we built an app and looked at what the server sends.",
  },
  {
    title: "How it is built",
    text: "With Next.js, React and TypeScript. Every lesson is a file with content and a small program. Shared pictures turn its steps into moving blocks, arrows, component trees and queues. All pages are built in advance, so there is no database and no login.",
  },
];

const maker = {
  title: "Who makes it",
  text: "VisualTech is made by Aditya Singh, a developer who also learns with it. The code is public, and every message helps to decide what comes next.",
};

const wide = "mx-auto w-full max-w-7xl px-5 sm:px-8";

export default function AboutPage() {
  return (
    <main className="flex-1">
      {/* The head and what VisualTech is fill the first window. */}
      <div className="first-window flex flex-col">
        <section className="border-b border-line bg-soft">
          <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
            <div>
              <h1 className="text-4xl font-semibold sm:text-5xl">About VisualTech</h1>
              <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-muted">A place to see how tech works. For people who understand a thing when they can watch it move.</p>
            </div>
          </div>
        </section>
        <dl className={`${wide} grid flex-1 grid-cols-1 content-center gap-x-14 gap-y-10 py-12 lg:grid-cols-2`}>
          {sections.map((section) => (
            <Text key={section.title} {...section} />
          ))}
        </dl>
      </div>

      <div className={`${wide} border-t border-line py-14 lg:py-20`}>
        <dl className="grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-2">
          <Text {...maker} />
          <div className="card p-6">
            <dt className="text-xl font-semibold">Today</dt>
            <dd className="mt-3">
              <ul className="space-y-1">
                {subjects.map((subject) => (
                  <li key={subject.slug}>
                    <Link href={`/${subject.slug}`} className="inline-block py-1 text-accent underline-offset-4 hover:underline">
                      {subject.levels.flatMap(readyLessons).length} lessons: {subject.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className="mt-14 flex flex-wrap gap-4">
          <Link href="/paths" className="button button-main">
            Choose a path
          </Link>
          <a href={feedbackLink(site, { title: "Feedback", path: "/" })} className="button">
            Send feedback
          </a>
        </div>
      </div>
    </main>
  );
}

function Text({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <dt className="text-xl font-semibold">{title}</dt>
      <dd className="mt-2 max-w-[60ch] leading-relaxed text-muted">{text}</dd>
    </div>
  );
}
