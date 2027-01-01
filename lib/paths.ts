import { readyLessons, subjects } from "./catalog.ts";

export type PathPart = { name: string; about: string; lessons: string[] };
export type LearningPath = {
  slug: string;
  name: string;
  about: string;
  forWhom: string;
  time: string; // about how long it takes
  parts: PathPart[]; // lessons by slug, in the order to learn them
};

// Ready-made orders of lessons that exist already, one for each goal.
export const paths: LearningPath[] = [
  {
    slug: "dsa-from-zero",
    name: "DSA from zero",
    about: "From your first search to recursion and trees, each lesson prepares the next one.",
    forWhom: "You can write a loop and a function, and algorithms are new to you.",
    time: "About 4 weeks, 1 lesson a day",
    parts: [
      { name: "Walk through a list", about: "Look at each item once, and remember something.", lessons: ["find-maximum", "linear-search", "reverse-array", "move-zeroes", "palindrome"] },
      { name: "Search and sort", about: "See why order makes a search fast.", lessons: ["binary-search", "bubble-sort", "insertion-sort", "merge-sort", "quick-sort"] },
      { name: "Ways to store things", about: "Four structures that most programs use.", lessons: ["stack", "queue", "linked-list", "hash-table"] },
      { name: "First patterns", about: "Small ideas that solve many problems.", lessons: ["two-sum", "valid-parentheses", "pair-with-sum", "maximum-window-sum", "prefix-sum", "maximum-subarray"] },
      { name: "Functions that call themselves", about: "Recursion, first with numbers and then with trees.", lessons: ["factorial", "tower-of-hanoi", "tree-traversals", "tree-height", "search-tree-find"] },
      { name: "A first look further", about: "Graphs, and saving answers.", lessons: ["breadth-first-search", "depth-first-search", "climbing-stairs"] },
    ],
  },
  {
    slug: "coding-interview",
    name: "Coding interview",
    about: "The patterns behind most interview problems, each with its best known examples.",
    forWhom: "You know the basics of DSA and have interviews soon.",
    time: "About 5 weeks, 1 lesson a day",
    parts: [
      { name: "Two pointers and windows", about: "Move through a list only once.", lessons: ["pair-with-sum", "container-with-most-water", "three-sum", "trapping-rain-water", "longest-unique-substring", "shortest-subarray-with-sum"] },
      { name: "Hashing and sums", about: "Remember what you have seen.", lessons: ["two-sum", "group-anagrams", "longest-consecutive-run", "subarray-sum-equals-k", "product-except-self"] },
      { name: "One pass", about: "Keep the best answer so far.", lessons: ["maximum-subarray", "best-time-to-sell", "merge-intervals", "jump-game"] },
      { name: "Stacks and lists", about: "The last one in, and arrows that change.", lessons: ["valid-parentheses", "next-greater-element", "reverse-linked-list", "linked-list-cycle", "merge-sorted-lists", "lru-cache"] },
      { name: "Search in a smart way", about: "Binary search where you do not expect it.", lessons: ["search-rotated-array", "find-peak"] },
      { name: "Trees and graphs", about: "Visit everything, in the right order.", lessons: ["level-order-traversal", "invert-tree", "validate-search-tree", "number-of-islands", "topological-sort"] },
      { name: "Try and remember", about: "Backtracking and dynamic programming.", lessons: ["subsets", "permutations", "house-robber", "coin-change", "longest-common-subsequence", "edit-distance"] },
    ],
  },
  {
    slug: "frontend-interview",
    name: "Frontend interview",
    about: "The JavaScript questions that come up again and again, from references to the event loop.",
    forWhom: "You work with JavaScript or React and want to explain what really happens.",
    time: "About 3 weeks, 1 lesson a day",
    parts: [
      { name: "Values in memory", about: "What is copied, and what is shared.", lessons: ["values-and-references", "copies", "equality"] },
      { name: "Functions", about: "What runs, and what it remembers.", lessons: ["call-stack", "hoisting", "scope-chain", "closures", "var-and-let-in-a-loop", "remember-results"] },
      { name: "Objects", about: "Who is calling, and where a method comes from.", lessons: ["this", "call-apply-bind", "prototypes", "classes"] },
      { name: "The page", about: "Clicks, typing and scrolling.", lessons: ["event-bubbling", "event-delegation", "debounce", "throttle"] },
      { name: "Waiting", about: "The part that interviews like most.", lessons: ["event-loop", "promises", "promise-errors", "async-and-await", "promise-all-and-friends", "interview-mix"] },
    ],
  },
  {
    slug: "system-design-in-two-weeks",
    name: "System design in 2 weeks",
    about: "From one server to a news feed. The last days are complete designs.",
    forWhom: "You build apps and want to know how they grow.",
    time: "2 weeks, 1 or 2 lessons a day",
    parts: [
      { name: "How a request travels", about: "From the address to the answer.", lessons: ["client-and-server", "dns", "http-and-apis", "latency-and-throughput"] },
      { name: "More users", about: "More servers, and who shares the work.", lessons: ["vertical-and-horizontal-scaling", "load-balancer", "stateless-servers", "caching", "cdn"] },
      { name: "Data that grows", about: "Find it fast, copy it, split it.", lessons: ["sql-and-nosql", "database-index", "database-replication", "sharding", "cap-theorem"] },
      { name: "Parts that talk", about: "Messages, limits and failures.", lessons: ["message-queue", "publish-and-subscribe", "polling-and-websockets", "rate-limiting", "circuit-breaker"] },
      { name: "Complete designs", about: "Put it all together.", lessons: ["url-shortener", "notification-system", "chat-app", "news-feed"] },
    ],
  },
];

export type LessonLink = { slug: string; title: string; summary: string; href: string; place: string };

// Every ready lesson, by its slug.
export const lessonLinks: Record<string, LessonLink> = Object.fromEntries(
  subjects.flatMap((subject) =>
    subject.levels.flatMap((level) =>
      readyLessons(level).map(({ slug, title, summary = "" }) => [
        slug!,
        { slug: slug!, title, summary, href: `/${subject.slug}/${level.slug}/${slug}`, place: `${subject.shortName}, ${level.name}` },
      ]),
    ),
  ),
);

export const findPath = (slug: string) => paths.find((path) => path.slug === slug);
export const slugsOf = ({ parts }: LearningPath) => parts.flatMap(({ lessons }) => lessons);

// For a lesson: each path it is in, with the lesson that comes after it there.
export function pathsWith(slug: string) {
  return paths.flatMap((path) => {
    const slugs = slugsOf(path);
    const position = slugs.indexOf(slug);
    if (position < 0) return [];
    const next = slugs[position + 1];
    return [{ slug: path.slug, name: path.name, position: position + 1, length: slugs.length, next: next ? lessonLinks[next] : undefined }];
  });
}
