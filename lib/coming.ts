// Subjects we want to add, and a few lessons each could have. None of them has a page yet.
export type ComingSubject = { name: string; about: string; lessons: string[]; isNext?: boolean };

export const comingSubjects: ComingSubject[] = [
  { name: "React", about: "See which component renders again, and why.", lessons: ["State and re-render", "Keys in a list", "useEffect", "Server components"], isNext: true },
  { name: "Next.js", about: "Where a page is made: on the server, in advance, or in the browser.", lessons: ["Static and server pages", "Caching", "Streaming"] },
  { name: "Node.js", about: "How one thread answers many requests.", lessons: ["The event loop on a server", "Streams", "Middleware"] },
  { name: "TypeScript", about: "See a type get smaller with every check.", lessons: ["Narrowing", "Generics", "Union types"] },
  { name: "The browser", about: "From HTML to the pixels on your screen.", lessons: ["How a page is drawn", "Cookies", "CORS", "Browser cache"], isNext: true },
  { name: "Git", about: "Commits are dots, and branches are names that move.", lessons: ["Commit and branch", "Merge", "Rebase"] },
  { name: "SQL", about: "Watch tables find each other.", lessons: ["Joins", "Group by", "Transactions"] },
  { name: "How AI works", about: "What happens between your question and the answer.", lessons: ["Tokens", "Embeddings", "Attention", "RAG"], isNext: true },
  { name: "Python", about: "The same clear view of memory, for Python.", lessons: ["Lists and references", "Generators", "Decorators"] },
];
