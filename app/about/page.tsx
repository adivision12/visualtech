import Link from "next/link";
import { readyLessons, subjects } from "@/lib/catalog";
import { feedbackLink, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description: "Why VisualTech exists, how it is built, and how the lessons are checked.",
  path: "/about",
});

const count = (slug: string) =>
  subjects.find((subject) => subject.slug === slug)!.levels.flatMap(readyLessons).length;

const sections = [
  {
    title: "The problem",
    text: "Code and system design are hard to learn from text alone. You read that a pointer moves or that a queue fills up, and you have to imagine the rest.",
  },
  {
    title: "The idea",
    text: `Show it. ${count("dsa")} algorithm lessons, ${count("javascript")} JavaScript lessons and ${count("system-design")} system design lessons play step by step, and say why each step happens. In the algorithm lessons you can also enter your own input, and in the JavaScript lessons you can change the program.`,
  },
  {
    title: "How it is built",
    text: "With Next.js, React and TypeScript. Every lesson is a file with content and, for algorithms, a small program that records each step. One shared stage turns those steps into moving blocks and arrows. All pages are built in advance, so there is no database and no login.",
  },
  {
    title: "How the lessons are checked",
    text: "Each algorithm is shown in JavaScript, Python, Java and C++. Tests run all four versions with many inputs and compare the answers. The animation has to give the same answer too. The programs of the JavaScript lessons are run for real, and the animation has to print the same.",
  },
  {
    title: "Your data",
    text: "Finished lessons and your chosen language are saved in your own browser. They are not sent to us.",
  },
];

export default function AboutPage() {
  const feedback = feedbackLink(site, { title: "Feedback", path: "/" });
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-5xl font-bold text-balance sm:text-6xl">About VisualTech</h1>
      {sections.map(({ title, text }) => (
        <section key={title} className="mt-10">
          <h2 className="text-3xl font-bold">{title}</h2>
          <p className="mt-2 text-lg leading-relaxed text-muted">{text}</p>
        </section>
      ))}
      <div className="mt-12 flex flex-wrap gap-4">
        <Link href="/dsa" className="button button-main">
          Learn algorithms
        </Link>
        {feedback && (
          <a href={feedback} className="button">
            Send feedback
          </a>
        )}
      </div>
    </main>
  );
}
