import type { ListedLesson, Subject } from "./catalog.ts";

export type SearchEntry = Pick<ListedLesson, "title" | "slug" | "summary"> & {
  href: string; // planned lessons lead to the page that lists them
  place: string;
  titleText: string;
  allText: string;
};

// "Knuth–Morris–Pratt" and "knuth morris pratt" should find each other.
const simplify = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{Letter}\p{Number}/]+/gu, " ")
    .trim();

// "useEffect" is also found as "use effect".
const splitNames = (text: string) => text.replace(/(\p{Lowercase})(\p{Uppercase})/gu, "$1 $2");

export function createSearchIndex(subjects: Subject[]): SearchEntry[] {
  return subjects.flatMap((subject) =>
    subject.levels.flatMap((level) =>
      level.topics.flatMap((topic) =>
        topic.lessons.map(({ slug, title, summary = "", keywords = "" }) => {
          const all = [title, keywords, summary, topic.name].join(" ");
          const levelHref = `/${subject.slug}/${level.slug}`;
          return {
            title,
            slug,
            summary,
            href: slug ? `${levelHref}/${slug}` : levelHref,
            place: `${subject.shortName}, ${level.name}`,
            titleText: simplify(title),
            allText: simplify(`${all} ${splitNames(all)}`),
          };
        }),
      ),
    ),
  );
}

export function searchLessons(index: SearchEntry[], query: string): SearchEntry[] {
  const text = simplify(query);
  if (!text) return [];
  const words = text.split(" ");

  // Lower is better: the whole title, the start of the title, a word in it, then anything else.
  function rank({ titleText, slug }: SearchEntry) {
    const planned = slug ? 0 : 1;
    if (titleText === text) return planned - 2;
    if (titleText.startsWith(text)) return planned;
    if (words.every((word) => ` ${titleText}`.includes(` ${word}`))) return 2 + planned;
    return 4 + planned;
  }

  return index
    .filter(({ allText }) => words.every((word) => ` ${allText}`.includes(` ${word}`)))
    .toSorted((a, b) => rank(a) - rank(b));
}
