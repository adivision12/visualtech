import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FirstWindow } from "@/components/first-window";
import { InterviewPractice } from "@/components/interview-practice";
import { idOf } from "@/components/jump-links";
import { findSubject } from "@/lib/catalog";
import { interviewOf, interviewSubjects } from "@/lib/interview";
import { pageMetadata } from "@/lib/site";

export const dynamicParams = false;

export const generateStaticParams = () => interviewSubjects.map(({ slug }) => ({ subject: slug }));

const all = (topics: ReturnType<typeof interviewOf>) =>
  topics.flatMap(({ lessons }) => lessons.flatMap(({ title, href, questions }) => questions.map((question) => ({ ...question, title, href }))));

export async function generateMetadata({ params }: PageProps<"/[subject]/interview">): Promise<Metadata> {
  const subject = findSubject((await params).subject)!;
  const count = all(interviewOf(subject)).length;
  return pageMetadata({
    title: `${subject.shortName} interview questions`,
    description: `${count} ${subject.shortName} interview questions with short answers in simple words, and a visual lesson for each one.`,
    path: `/${subject.slug}/interview`,
  });
}

export default async function InterviewPage({ params }: PageProps<"/[subject]/interview">) {
  const subject = findSubject((await params).subject)!;
  const topics = interviewOf(subject);
  const questions = all(topics);
  return (
    <main className="flex-1">
      <FirstWindow>
        <div>
          <Breadcrumbs links={[{ name: subject.name, href: `/${subject.slug}` }]} />
          <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl">{subject.shortName} interview questions</h1>
          <p className="mt-4 max-w-[46ch] text-lg text-muted">
            {questions.length} questions with answers in simple words. An answer stays in your mind when you have seen it, so each one links to its lesson.
          </p>
          <nav aria-label="Topics" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {topics.map(({ name, level, lessons }) => (
                <li key={`${level} ${name}`}>
                  <a href={`#${idOf(`${level} ${name}`)}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium hover:border-accent hover:text-accent lg:min-h-9">
                    {name} <span className="font-normal text-muted">{all([{ name, level, lessons }]).length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <InterviewPractice questions={questions} />
      </FirstWindow>
      <div className="mx-auto w-full max-w-4xl px-5 pt-2 pb-20 sm:px-8">
        {topics.map(({ name, level, lessons }) => (
          <section key={`${level} ${name}`} id={idOf(`${level} ${name}`)} className="scroll-mt-6 pt-14">
            <h2 className="text-2xl font-semibold sm:text-3xl">{name}</h2>
            {lessons.map(({ title, href, questions }) => (
              <div key={href} className="mt-7">
                <h3 className="text-lg font-semibold">
                  <Link href={href} className="inline-block py-1 text-accent underline-offset-4 hover:underline">
                    {title}
                  </Link>
                </h3>
                <div className="mt-1 border-b border-line">
                  {questions.map(({ question, answer }) => (
                    <details key={question} className="group border-t border-line">
                      <summary className="flex min-h-13 cursor-pointer list-none items-center gap-4 py-3 text-lg hover:text-accent [&::-webkit-details-marker]:hidden">
                        <span aria-hidden="true" className="text-2xl leading-none text-accent group-open:rotate-45 motion-safe:transition-transform">
                          +
                        </span>
                        {question}
                      </summary>
                      <p className="max-w-[65ch] pb-5 pl-8 text-muted">{answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
