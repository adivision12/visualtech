import type { Subject } from "../catalog.ts";

export const typescript: Subject = {
  slug: "typescript",
  name: "TypeScript",
  shortName: "TypeScript",
  about: "See what the compiler knows about each value, line by line.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "Types for values, objects and functions, and what a check teaches the compiler.",
      topics: [
        {
          name: "What TypeScript does",
          about: "It reads your code before it runs, and tells you what cannot work.",
          lessons: [
            { slug: "types-are-erased", title: "Types are gone at runtime", keywords: "compile erase strip build tsc runtime", summary: "TypeScript checks your code, and then removes every type." },
            { slug: "type-inference", title: "Inference", keywords: "infer let const literal widening as const", summary: "You do not write most types. TypeScript reads them from the values." },
            { slug: "object-types", title: "Types for objects", keywords: "interface type optional readonly excess property structural", summary: "Say once what an object has, and every typing mistake is found." },
            { slug: "function-types", title: "Types for functions", keywords: "parameter return void callback signature", summary: "Check what goes in and what comes out, for callbacks too." },
          ],
        },
        {
          name: "One of several",
          about: "A value can have more than one type, until you check it.",
          lessons: [
            { slug: "union-types", title: "Union types", keywords: "union literal or string number enum", summary: "A value of several types can only do what all of them can do." },
            { slug: "narrowing", title: "Narrowing", keywords: "typeof in instanceof control flow guard", summary: "After each check, TypeScript knows more about the value." },
            { slug: "null-and-undefined", title: "Values that can be missing", keywords: "strictNullChecks optional chaining nullish non-null undefined", summary: "TypeScript reminds you of every value that may not be there." },
            { slug: "any-unknown-never", title: "any, unknown and never", keywords: "any unknown never top bottom exhaustive", summary: "One turns the checks off, one asks for a check, and one can never happen." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "Types that describe your app, and types made from other types.",
      topics: [
        {
          name: "Types for real data",
          about: "States of a page, and answers of a server.",
          lessons: [
            { slug: "discriminated-unions", title: "States that cannot be wrong", keywords: "discriminated tagged union status loading error switch exhaustive", summary: "One field tells TypeScript which other fields are there." },
            { slug: "type-guards", title: "Data from outside", keywords: "type guard predicate is assertion as json api validate unknown zod", summary: "A type does not check the answer of a server. Your code has to." },
          ],
        },
        {
          name: "Types from types",
          about: "Write a type once, and make the others from it.",
          lessons: [
            { slug: "generics", title: "Generics", keywords: "generic type parameter extends constraint T", summary: "A type with a gap, filled in each time you use it." },
            { slug: "keyof-and-typeof", title: "keyof and typeof", keywords: "keyof typeof indexed access lookup as const", summary: "Get the names and the types out of an object that you have already." },
            { slug: "utility-types", title: "Utility types", keywords: "Partial Pick Omit Record Required ReturnType", summary: "Make a smaller or looser type from a big one, with one word." },
            { slug: "mapped-and-conditional-types", title: "Build your own utility", keywords: "mapped conditional infer distributive template", summary: "A loop and an if, but for types." },
          ],
        },
        {
          name: "In a project",
          about: "Where you meet types every day.",
          lessons: [{ slug: "typescript-with-react", title: "Types in React", keywords: "props children event useState ref tsx component", summary: "Props, events and state, with as few written types as possible." }],
        },
      ],
    },
  ],
};
