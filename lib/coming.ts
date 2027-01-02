// Subjects we want to add, and a few lessons each could have. None of them has a page yet.
export type ComingSubject = { name: string; about: string; lessons: string[]; isNext?: boolean };

export const comingSubjects: ComingSubject[] = [
  { name: "Git", about: "Commits are dots, and branches are names that move.", lessons: ["Commit and branch", "Merge", "Rebase"], isNext: true },
  { name: "How AI works", about: "What happens between your question and the answer.", lessons: ["Tokens", "Embeddings", "Attention", "RAG"], isNext: true },
  { name: "Python", about: "The same clear view of memory, for Python.", lessons: ["Lists and references", "Generators", "Decorators"] },
];
