import { readyLessons, subjects } from "./catalog.ts";

export type PathPart = { name: string; about: string; lessons: string[] };
export type PathKind = "job" | "interview" | "subject";
export type LearningPath = {
  slug: string;
  kind: PathKind; // the roadmap for a job, questions for an interview, or one subject from its start
  name: string;
  about: string;
  forWhom: string;
  time: string; // about how long it takes
  parts: PathPart[]; // lessons by slug, in the order to learn them
};

// Ready-made orders of lessons that exist already, one for each goal.
export const paths: LearningPath[] = [
  {
    slug: "frontend-developer",
    kind: "job",
    name: "Frontend developer",
    about: "From the language to a complete website with Next.js, and the questions that come in an interview.",
    forWhom: "You want your first frontend job, or you work already and want to close the gaps.",
    time: "About 13 weeks, 1 lesson a day",
    parts: [
      { name: "JavaScript that you can explain", about: "Values, functions that remember, and waiting. React is built on these.", lessons: ["values-and-references", "copies", "equality", "array-copies", "destructuring", "call-stack", "scope-chain", "closures", "this", "event-loop", "promises", "async-and-await", "promise-all-and-friends"] },
      { name: "The page and its events", about: "Clicks, typing and scrolling, without a framework.", lessons: ["event-bubbling", "event-delegation", "debounce", "throttle"] },
      { name: "Inside the browser", about: "How your page gets on the screen, and what is kept there.", lessons: ["from-address-to-page", "from-html-to-pixels", "script-loading", "layout-and-paint", "browser-storage", "browser-cache"] },
      { name: "React, the basics", about: "Components, state and lists. Build a small app after this part.", lessons: ["jsx", "props", "conditional-rendering", "lists-and-keys", "use-state", "event-handlers", "state-snapshot", "batching", "controlled-inputs", "immutable-state", "lifting-state"] },
      { name: "TypeScript", about: "Most teams expect it. Add it to your small app.", lessons: ["types-are-erased", "type-inference", "object-types", "function-types", "union-types", "narrowing", "null-and-undefined", "any-unknown-never", "generics", "utility-types", "typescript-with-react"] },
      { name: "React, behind the scenes", about: "Why it renders, and how effects work with the world outside.", lessons: ["render-and-commit", "re-renders", "reconciliation", "use-effect", "effect-cleanup", "stale-closures", "fetch-in-an-effect", "use-ref", "custom-hooks", "use-context", "use-reducer"] },
      { name: "Fast and modern React", about: "Less work, better waiting, and forms in React 19.", lessons: ["react-memo", "lazy-and-suspense", "transitions", "error-boundaries", "form-actions", "optimistic-updates"] },
      { name: "Next.js, real websites", about: "Pages, servers and data that stays fresh.", lessons: ["file-routing", "layouts", "dynamic-routes", "server-components", "client-components", "hydration", "rendering-ways", "streaming-pages", "server-data-fetching", "use-cache", "revalidation", "server-actions", "image-and-font", "metadata-and-seo", "build-and-deploy"] },
      { name: "Safe and fast websites", about: "What a good frontend developer looks after, and nobody asks for.", lessons: ["web-vitals", "lazy-loading", "cors", "cookie-rules", "xss", "csrf", "http-and-apis", "cdn", "polling-and-websockets"] },
      { name: "For the coding round", about: "The patterns that frontend interviews ask for most.", lessons: ["two-sum", "valid-parentheses", "longest-unique-substring", "maximum-subarray", "merge-intervals", "level-order-traversal", "climbing-stairs", "interview-mix"] },
    ],
  },
  {
    slug: "backend-developer",
    kind: "job",
    name: "Backend developer",
    about: "From your first Node.js program to an API with login, a database and more than one server.",
    forWhom: "You know some JavaScript and want to work on the side that nobody sees.",
    time: "About 11 weeks, 1 lesson a day",
    parts: [
      { name: "JavaScript for a server", about: "You do not need all of it. These lessons come back every day.", lessons: ["values-and-references", "closures", "errors", "event-loop", "promises", "promise-errors", "async-and-await", "promise-all-and-friends"] },
      { name: "Node.js, from zero", about: "Programs, modules, files and events.", lessons: ["what-is-node", "process-and-environment", "node-modules", "commonjs-and-esm", "npm-packages", "read-files", "file-paths", "buffers", "event-emitter", "async-errors"] },
      { name: "One thread, many people", about: "The idea that decides how you write everything else.", lessons: ["node-event-loop", "blocking-the-loop", "thread-pool"] },
      { name: "Build an API", about: "Requests, answers, checks and errors. Build a small API after this part.", lessons: ["http-and-apis", "first-server", "request-body", "express-middleware", "rest-api", "input-validation", "express-errors", "streams", "backpressure"] },
      { name: "Know who is there", about: "Passwords, sessions and tokens.", lessons: ["password-hashing", "sessions-and-cookies", "jwt"] },
      { name: "SQL", about: "Ask for the right rows, and connect tables.", lessons: ["select-and-where", "null-in-sql", "group-by", "where-or-having", "table-keys", "inner-join", "left-join", "window-functions", "normalization"] },
      { name: "Databases in your code", about: "Ask well, keep data correct, and find it fast.", lessons: ["sql-injection", "n-plus-one", "transactions-in-node", "connection-pool", "query-plans", "index-with-two-columns", "pagination", "sql-and-nosql"] },
      { name: "TypeScript", about: "Most backends with Node.js use it today.", lessons: ["types-are-erased", "type-inference", "object-types", "union-types", "narrowing", "type-guards", "generics"] },
      { name: "Run it for real", about: "More cores, clean stops, tests and limits.", lessons: ["testing-with-node", "worker-threads", "cluster", "graceful-shutdown", "rate-limiting"] },
      { name: "More than one server", about: "What changes when many people come.", lessons: ["vertical-and-horizontal-scaling", "load-balancer", "stateless-servers", "caching", "message-queue", "circuit-breaker", "url-shortener"] },
      { name: "For the coding round", about: "The patterns that backend interviews ask for most.", lessons: ["hash-table", "two-sum", "subarray-sum-equals-k", "lru-cache", "merge-intervals", "number-of-islands", "topological-sort", "coin-change"] },
    ],
  },
  {
    slug: "full-stack-developer",
    kind: "job",
    name: "Full stack developer",
    about: "One person, the whole feature: the button, the server behind it, and the data below.",
    forWhom: "You want to build complete products, alone or in a small team.",
    time: "About 11 weeks, 1 lesson a day",
    parts: [
      { name: "JavaScript on both sides", about: "One language for the browser and the server.", lessons: ["values-and-references", "copies", "closures", "event-loop", "promises", "async-and-await", "promise-all-and-friends"] },
      { name: "The browser", about: "Where your code meets people.", lessons: ["from-address-to-page", "from-html-to-pixels", "browser-storage", "cors", "cookie-rules", "xss"] },
      { name: "React", about: "Build the part that people see.", lessons: ["jsx", "props", "lists-and-keys", "use-state", "state-snapshot", "controlled-inputs", "immutable-state", "lifting-state", "re-renders", "use-effect", "fetch-in-an-effect", "custom-hooks", "use-context"] },
      { name: "Node.js and APIs", about: "Build the part behind it.", lessons: ["what-is-node", "node-modules", "npm-packages", "node-event-loop", "first-server", "request-body", "express-middleware", "rest-api", "input-validation", "express-errors"] },
      { name: "Data and login", about: "Store it safely, and know who asks.", lessons: ["select-and-where", "group-by", "inner-join", "left-join", "sql-injection", "n-plus-one", "transactions-in-node", "password-hashing", "sessions-and-cookies", "jwt"] },
      { name: "TypeScript", about: "One set of types for both sides.", lessons: ["type-inference", "object-types", "union-types", "narrowing", "generics", "utility-types"] },
      { name: "Next.js brings it together", about: "Both sides in one project.", lessons: ["file-routing", "layouts", "dynamic-routes", "server-components", "client-components", "hydration", "rendering-ways", "server-data-fetching", "use-cache", "revalidation", "server-actions", "route-handlers", "auth-in-nextjs", "environment-secrets", "build-and-deploy"] },
      { name: "The big picture", about: "What your app needs when it grows.", lessons: ["client-and-server", "load-balancer", "caching", "cdn", "database-index", "message-queue", "rate-limiting", "url-shortener"] },
    ],
  },
  {
    slug: "dsa-from-zero",
    kind: "subject",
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
    kind: "interview",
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
    kind: "interview",
    name: "Frontend interview",
    about: "The questions about JavaScript, the browser and React that come up again and again.",
    forWhom: "You work with JavaScript or React and want to explain what really happens.",
    time: "About 6 weeks, 1 lesson a day",
    parts: [
      { name: "Values in memory", about: "What is copied, and what is shared.", lessons: ["values-and-references", "copies", "equality"] },
      { name: "Functions", about: "What runs, and what it remembers.", lessons: ["call-stack", "hoisting", "scope-chain", "closures", "var-and-let-in-a-loop", "remember-results"] },
      { name: "Objects", about: "Who is calling, and where a method comes from.", lessons: ["this", "call-apply-bind", "prototypes", "classes"] },
      { name: "The page", about: "Clicks, typing and scrolling.", lessons: ["event-bubbling", "event-delegation", "debounce", "throttle"] },
      { name: "Waiting", about: "The part that interviews like most.", lessons: ["event-loop", "promises", "promise-errors", "async-and-await", "promise-all-and-friends", "interview-mix"] },
      { name: "The browser", about: "Questions about speed and safety.", lessons: ["from-address-to-page", "from-html-to-pixels", "script-loading", "web-vitals", "browser-storage", "cors", "xss", "csrf"] },
      { name: "React", about: "What renders, when, and why.", lessons: ["state-snapshot", "batching", "lists-and-keys", "re-renders", "reconciliation", "use-effect", "stale-closures", "fetch-in-an-effect", "react-memo", "custom-hooks"] },
    ],
  },
  {
    slug: "react-interview",
    kind: "interview",
    name: "React interview",
    about: "The questions that decide a React interview, from state to React 19.",
    forWhom: "You have used React for some months and have an interview soon.",
    time: "About 4 weeks, 1 lesson a day",
    parts: [
      { name: "State", about: "The first questions in nearly every interview.", lessons: ["use-state", "state-snapshot", "batching", "immutable-state", "controlled-inputs"] },
      { name: "Rendering", about: "What renders again, and how React compares.", lessons: ["render-and-commit", "re-renders", "reconciliation", "lists-and-keys"] },
      { name: "Hooks", about: "Effects, old values, and why there are rules.", lessons: ["use-effect", "effect-cleanup", "stale-closures", "fetch-in-an-effect", "use-ref", "use-layout-effect", "rules-of-hooks", "custom-hooks"] },
      { name: "Bigger apps", about: "State for many components, and speed.", lessons: ["lifting-state", "use-reducer", "use-context", "react-memo", "lazy-and-suspense", "transitions"] },
      { name: "What is new", about: "React 19 and the server.", lessons: ["error-boundaries", "form-actions", "optimistic-updates", "server-components", "hydration"] },
    ],
  },
  {
    slug: "nodejs-interview",
    kind: "interview",
    name: "Node.js interview",
    about: "The event loop, streams, errors, login and databases: what backend interviews really ask.",
    forWhom: "You have built an API and have an interview soon.",
    time: "About 4 weeks, 1 lesson a day",
    parts: [
      { name: "How Node.js works", about: "These come first, always.", lessons: ["what-is-node", "node-event-loop", "blocking-the-loop", "thread-pool", "commonjs-and-esm"] },
      { name: "Events, errors and streams", about: "What shows that you have used it for real.", lessons: ["event-emitter", "async-errors", "buffers", "streams", "backpressure"] },
      { name: "APIs", about: "Design one, and say why.", lessons: ["express-middleware", "rest-api", "input-validation", "express-errors", "rate-limiting"] },
      { name: "Login and databases", about: "Where security questions come from.", lessons: ["password-hashing", "sessions-and-cookies", "jwt", "sql-injection", "n-plus-one", "transactions-in-node", "connection-pool"] },
      { name: "In production", about: "More cores and clean stops.", lessons: ["worker-threads", "cluster", "graceful-shutdown", "load-balancer", "message-queue"] },
    ],
  },
  {
    slug: "sql-interview",
    kind: "interview",
    name: "SQL interview",
    about: "Joins, groups, window functions and slow queries, in the order that they are asked.",
    forWhom: "You have a backend, full stack or data interview soon.",
    time: "2 weeks, 1 lesson a day",
    parts: [
      { name: "The questions at the start", about: "Short ones, with a trap in each.", lessons: ["select-and-where", "null-in-sql", "group-by", "where-or-having"] },
      { name: "More than one table", about: "Joins are in every SQL interview.", lessons: ["table-keys", "inner-join", "left-join", "normalization"] },
      { name: "The harder half", about: "Use one answer to get the next one.", lessons: ["subqueries-and-with", "window-functions", "top-per-group"] },
      { name: "Why is it slow?", about: "For jobs with real data.", lessons: ["query-plans", "index-with-two-columns", "pagination", "n-plus-one", "transactions-in-node"] },
    ],
  },
  {
    slug: "system-design-in-two-weeks",
    kind: "subject",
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

export const pathKinds: { kind: PathKind; name: string; about: string }[] = [
  { kind: "job", name: "For a job", about: "The whole way, in an order that works. Skip what you know already." },
  { kind: "interview", name: "For an interview", about: "What is asked most, and nothing else." },
  { kind: "subject", name: "One subject from the start", about: "When you want to learn one thing well." },
];
export const pathsOf = (kind: PathKind) => paths.filter((path) => path.kind === kind);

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
