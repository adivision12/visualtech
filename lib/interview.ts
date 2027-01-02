import { loadTour, tourSubjects } from "@/features/tour/lessons";
import { readyLessons, subjects, type Subject } from "./catalog";

export type InterviewQuestion = { question: string; answer: string };
export type InterviewTopic = { name: string; level: string; lessons: { title: string; href: string; questions: InterviewQuestion[] }[] };

// The subjects whose lessons come with interview questions.
export const interviewSubjects = subjects.filter(({ slug }) => (tourSubjects as readonly string[]).includes(slug));

// Server only. All interview questions of a subject, in the order of its lessons.
export function interviewOf({ slug: subject, levels }: Subject): InterviewTopic[] {
  return levels.flatMap((level) =>
    level.topics.map(({ name, lessons }) => {
      const ready = readyLessons({ ...level, topics: [{ name, about: "", lessons }] });
      return {
        name,
        level: level.name,
        lessons: ready.map(({ slug, title }) => ({
          title,
          href: `/${subject}/${level.slug}/${slug}`,
          questions: loadTour(slug!).interview.map(([question, answer]) => ({ question, answer })),
        })),
      };
    }),
  );
}
