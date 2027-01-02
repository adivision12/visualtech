import type { Metadata } from "next";
import Link from "next/link";
import { ComingGrid } from "@/components/coming-grid";
import { PathBar } from "@/components/path-progress";
import { QuestionsList } from "@/components/questions-list";
import { StructuredData } from "@/components/structured-data";
import { SubjectIcon } from "@/components/subject-icon";
import { LiveShow } from "@/features/home/live-show";
import { PredictGame } from "@/features/home/predict-game";
import { createShows } from "@/features/home/shows";
import { LessonPicture } from "@/features/lesson-picture";
import { readyLessons, subjectGroups, subjects, type Subject } from "@/lib/catalog";
import { lessonLinks, pathsOf, slugsOf } from "@/lib/paths";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// The lesson whose picture stands for the whole subject.
const pictures: Record<string, string> = {
  dsa: "trapping-rain-water",
  javascript: "event-loop",
  react: "use-state",
  nextjs: "file-routing",
  nodejs: "node-event-loop",
  typescript: "narrowing",
  browser: "from-html-to-pixels",
  sql: "inner-join",
  "system-design": "message-queue",
};

const heroShows = ["use-state", "bubble-sort", "load-balancer"];

const count = (subject: Subject) => subject.levels.flatMap(readyLessons).length;
const total = subjects.reduce((sum, subject) => sum + count(subject), 0);

const steps = [
  { title: "Watch", text: "Play the lesson. Blocks, messages and values move, and one sentence says why." },
  { title: "Predict", text: "The lesson stops and asks what comes next. Thinking first is what makes it stay." },
  { title: "Try", text: "Use your own numbers, or change the program. Read the code beside it." },
  { title: "Revise", text: "A finished lesson comes back after 1, 3, 7 and 21 days, before you forget it." },
];

const questions = [
  { question: "Is it really free?", answer: "Yes. All lessons are open, and you do not need an account." },
  { question: "Where is my progress saved?", answer: "In your own browser. We do not see it. On another device you start fresh, and when you delete your browser data it is gone." },
  { question: "I am new. Where do I start?", answer: "With a roadmap. “Frontend developer”, “Backend developer” and “Full stack developer” show the whole way, from the language to the interview. Only for algorithms, take “DSA from zero”." },
  { question: "How do I know the lessons are right?", answer: "Tests run the code of every algorithm in four languages and compare the answers with the animation. The JavaScript, React and Node.js programs are really run. If you still find a mistake, every lesson has a link to tell us." },
  { question: "Is an AI answering me while I learn?", answer: "No. The text of a lesson is fixed and was checked before it went online, so everyone sees the same. We plan a small AI helper for your own questions, and it will be marked clearly." },
];

export default function Home() {
  return (
    <main className="flex-1">
      <StructuredData
        data={{
          "@type": "ItemList",
          itemListElement: subjects.map((subject, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Course",
              url: new URL(`/${subject.slug}`, site.url).href,
              name: `${subject.name}, visually`,
              description: subject.about,
              provider: { "@type": "Organization", name: site.name, url: site.url },
            },
          })),
        }}
      />

      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl xl:text-6xl">See how code works, one step at a time</h1>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted">
              {total} visual lessons, from algorithms to React, Node.js and system design. Watch each step, predict the next one, and understand why.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/roadmap" className="button button-main">
                Find your roadmap
              </Link>
              <a href="#subjects" className="button">
                See all subjects
              </a>
            </div>
            <p className="mt-5 text-muted">Free, and without a login.</p>
          </div>
          <LiveShow shows={createShows(heroShows)} hrefs={Object.fromEntries(heroShows.map((slug) => [slug, lessonLinks[slug].href]))} />
        </div>
      </section>

      <section id="subjects" className="mx-auto w-full max-w-7xl scroll-mt-4 px-5 pt-16 sm:px-8 lg:pt-24">
        <h2 className="text-3xl font-semibold sm:text-4xl">What do you want to understand?</h2>
        <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 xl:grid-cols-2">
          {subjectGroups.map((group) => {
            const isWide = group.subjects.length > 2;
            return (
              <section key={group.name} className={isWide ? "xl:col-span-2" : ""}>
                <h3 className="text-xl font-semibold">{group.name}</h3>
                <p className="mt-1 text-muted">{group.about}</p>
                <div className={`mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 ${isWide ? "lg:grid-cols-6" : ""}`}>
                  {group.subjects.map((subject, i) => (
                    <div key={subject.slug} className={isWide ? shareOfRow(i, group.subjects.length) : ""}>
                      <SubjectCard subject={subject} />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-x-14 gap-y-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div>
          <h2 className="text-3xl font-semibold sm:text-4xl">You do not just watch</h2>
          <p className="mt-4 max-w-[50ch] text-lg text-muted">Most videos play while your mind is somewhere else. Here, you answer first. Try three questions.</p>
          <ol className="mt-8 space-y-5">
            {steps.map(({ title, text }, i) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden="true" className="number">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="max-w-[48ch] text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <PredictGame />
      </section>

      <section className="border-y border-line bg-soft">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <h2 className="text-3xl font-semibold sm:text-4xl">A roadmap for the job you want</h2>
          <p className="mt-4 max-w-[60ch] text-lg text-muted">The right lessons in the right order, from the first one to the interview. Your place is remembered.</p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {pathsOf("job").map((path) => (
              <li key={path.slug} className="group relative grid items-center gap-x-10 gap-y-3 py-6 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                <div>
                  <h3 className="text-xl font-semibold">
                    <Link href={`/paths/${path.slug}`} className="cover group-hover:text-accent">
                      {path.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-muted">{path.about}</p>
                </div>
                <div>
                  <PathBar lessons={slugsOf(path).map((slug) => lessonLinks[slug])} />
                  <p className="mt-2 text-sm text-muted">{path.time}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/roadmap" className="button">
              See the roadmaps
            </Link>
            <Link href="/paths" className="button">
              All learning paths
            </Link>
          </div>
        </div>
      </section>

      <section className="stage-floor">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-x-16 gap-y-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">AI writes code. Why should you still learn this?</h2>
            <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-stage-muted">
              Because somebody has to know if the code is right. You can only check, fix and ask well when you can see in your mind what it does. That picture is what we build here.
            </p>
          </div>
          <dl className="divide-y divide-stage-line/40 border-y border-stage-line/40">
            {[
              ["Algorithms", "It works, but is it fast enough?"],
              ["React", "Why does this component render so often?"],
              ["Node.js", "What if a thousand people ask at once?"],
              ["System design", "What happens when this server stops?"],
            ].map(([subject, text]) => (
              <div key={subject} className="py-5">
                <dt className="text-stage-muted">{subject}</dt>
                <dd className="mt-1 text-xl font-medium">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <h2 className="text-3xl font-semibold sm:text-4xl">Coming soon</h2>
        <p className="mt-4 max-w-[60ch] text-lg text-muted">These subjects are planned. Tell us which one you need: what people ask for comes first.</p>
        <div className="mt-8">
          <ComingGrid />
        </div>
      </section>

      <div className="border-t border-line">
        <QuestionsList items={questions} />
      </div>

      <section className="border-t border-line bg-tint">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-8 px-5 py-14 sm:px-8">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">Your first lesson takes a few minutes</h2>
            <p className="mt-3 text-lg text-muted">Find the biggest number in a list, and see what the computer has to remember.</p>
          </div>
          <Link href="/dsa/fundamentals/find-maximum" className="button button-main">
            Open the first lesson
          </Link>
        </div>
      </section>
    </main>
  );
}

// Three cards in a row, or two on a tablet. The cards of the last row share it, so no place stays empty.
const shareOfRow = (i: number, count: number) =>
  `${count % 2 === 1 && i === count - 1 ? "sm:max-lg:col-span-2" : ""} ${count % 3 === 2 && i >= count - 2 ? "lg:col-span-3" : "lg:col-span-2"}`;

function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <article className="card relative flex h-full flex-col overflow-clip">
      {/* On a phone the pictures of nine subjects would make a very long page. */}
      <div className="max-sm:hidden">
        <LessonPicture slug={pictures[subject.slug]} />
      </div>
      <div className="flex flex-1 items-start gap-4 p-4 sm:p-5">
        <SubjectIcon slug={subject.slug} />
        <div>
          <h4 className="text-lg leading-tight font-semibold">
            <Link href={`/${subject.slug}`} className="cover">
              {subject.name}
            </Link>
          </h4>
          <p className="mt-1 text-muted">{subject.about}</p>
          <p className="mt-2 text-sm font-medium">{count(subject)} lessons</p>
        </div>
      </div>
    </article>
  );
}
