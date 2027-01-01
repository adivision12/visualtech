import { comingSubjects } from "@/lib/coming";
import { feedbackLink, site } from "@/lib/site";

export function ComingGrid({ showsLessons = false, only = comingSubjects }: { showsLessons?: boolean; only?: typeof comingSubjects }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {only.map(({ name, about, lessons }) => (
        <li key={name} className="card flex flex-col p-5">
          <h3 className="text-lg font-semibold">{name}</h3>
          <p className="mt-1 text-muted">{about}</p>
          {showsLessons && <p className="mt-3 text-sm text-muted">For example: {lessons.join(", ")}.</p>}
          <a
            href={feedbackLink(site, { title: `I want ${name}`, path: "/roadmap", question: `What do you want to understand about ${name}?` })}
            className="mt-auto inline-block self-start pt-3 pb-1 font-medium text-accent underline-offset-4 hover:underline"
          >
            I want this<span className="sr-only">: {name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
