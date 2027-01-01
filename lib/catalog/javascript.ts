import type { Subject } from "../catalog.ts";

export const javascript: Subject = {
  slug: "javascript",
  name: "JavaScript",
  shortName: "JavaScript",
  about: "See what happens behind your code: calls, queues, and what functions remember.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "How names, values and functions live in memory.",
      topics: [
        {
          name: "Names and values",
          about: "Some values are copied, and some are shared.",
          lessons: [
            { slug: "values-and-references", title: "Values and references", keywords: "pass by value reference primitive object", summary: "Two names can lead to one object." },
            { slug: "copies", title: "Shallow and deep copy", keywords: "spread structuredClone clone", summary: "Three dots copy only the first level." },
            { slug: "equality", title: "Equality", keywords: "== === NaN compare", summary: "Two objects that look the same are not equal." },
            { slug: "const-and-freeze", title: "const and freeze", keywords: "constant immutable Object.freeze", summary: "const fixes the name, not the object." },
            { slug: "array-copies", title: "Change or copy an array", keywords: "mutate push sort spread toSorted", summary: "Some array functions change the list, and some make a new one." },
            { slug: "destructuring", title: "Destructuring and spread", keywords: "rest default props", summary: "Take an object apart, and build a new one." },
          ],
        },
        {
          name: "Running a program",
          about: "What runs now, what waits, and what goes wrong.",
          lessons: [
            { slug: "call-stack", title: "Call stack", keywords: "recursion stack overflow", summary: "A pile of calls. Only the one on top runs." },
            { slug: "hoisting", title: "Hoisting", keywords: "temporal dead zone tdz var let", summary: "Names are known before the first line runs." },
            { slug: "errors", title: "try, catch and finally", keywords: "throw exception error handling", summary: "An error leaves one function after the other, until someone catches it." },
          ],
        },
        {
          name: "Functions that remember",
          about: "A function keeps the names it was made with.",
          lessons: [
            { slug: "scope-chain", title: "Scope chain", keywords: "lexical scope block shadowing", summary: "A function looks for a name in its own box, and then further out." },
            { slug: "closures", title: "Closures", keywords: "closure lexical counter private", summary: "A function remembers the box it was made in." },
            { slug: "var-and-let-in-a-loop", title: "var and let in a loop", keywords: "closure loop setTimeout 3 3 3", summary: "Why a loop with var prints the same number again and again." },
            { slug: "remember-results", title: "Remember a result", keywords: "memoize memoization cache once closure", summary: "Do slow work once, and give back the saved answer." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "How functions and objects work together, and how a page reacts.",
      topics: [
        {
          name: "Who is calling?",
          about: "The same function can give another answer.",
          lessons: [
            { slug: "this", title: "this", keywords: "this keyword binding context", summary: "Look at the call: who stands left of the dot?" },
            { slug: "call-apply-bind", title: "call, apply and bind", keywords: "this borrow method", summary: "Say yourself what this is." },
            { slug: "currying", title: "Currying", keywords: "partial application higher order function closure", summary: "Give one value now, and the other one later." },
          ],
        },
        {
          name: "Objects and classes",
          about: "Own values, shared methods.",
          lessons: [
            { slug: "prototypes", title: "Prototypes", keywords: "prototype chain inheritance Object.create", summary: "What an object does not have, it asks the one behind it." },
            { slug: "classes", title: "new and classes", keywords: "constructor instance method", summary: "Every object gets its own values, and all share the methods." },
            { slug: "extends-and-super", title: "extends and super", keywords: "inheritance subclass override", summary: "A class that only says what is different." },
          ],
        },
        {
          name: "Working with lists",
          about: "One small function, called for each item.",
          lessons: [
            { slug: "map-and-filter", title: "map and filter", keywords: "forEach array callback", summary: "Watch a new array grow, item by item." },
            { slug: "reduce", title: "reduce", keywords: "sum total accumulator array", summary: "Many values become one." },
            { slug: "sort", title: "sort", keywords: "compare function numbers array", summary: "Why 10 comes before 9, and how to fix it." },
          ],
        },
        {
          name: "Events in a page",
          about: "One click, and everyone who hears it.",
          lessons: [
            { slug: "event-bubbling", title: "Event bubbling", keywords: "capturing propagation stopPropagation click DOM", summary: "A click starts at the button and goes up." },
            { slug: "event-delegation", title: "Event delegation", keywords: "target currentTarget listener DOM", summary: "One listener on the parent is enough for all children." },
          ],
        },
        {
          name: "Not too often",
          about: "When something happens many times in a second.",
          lessons: [
            { slug: "debounce", title: "Debounce", keywords: "search input timer clearTimeout", summary: "Wait until nobody types any more, then run once." },
            { slug: "throttle", title: "Throttle", keywords: "scroll rate limit timer", summary: "Run at once, and then not again for a while." },
          ],
        },
      ],
    },
    {
      slug: "advanced",
      name: "Advanced",
      about: "How JavaScript waits without stopping, and how it cleans up.",
      topics: [
        {
          name: "Who goes next?",
          about: "One call stack, two queues.",
          lessons: [
            { slug: "event-loop", title: "Event loop", keywords: "microtask macrotask setTimeout promise async queue", summary: "Why a timer with 0 ms still has to wait." },
            { slug: "interview-mix", title: "The output question", keywords: "interview event loop async await setTimeout order", summary: "Timer, promise and async in one program. What prints first?" },
          ],
        },
        {
          name: "Waiting for a value",
          about: "Start something now, and use its result later.",
          lessons: [
            { slug: "promises", title: "Promises", keywords: "then chain resolve", summary: "A chain of steps for a value that comes later." },
            { slug: "promise-errors", title: "Errors in promises", keywords: "catch finally reject unhandled", summary: "An error skips every then, until a catch comes." },
            { slug: "async-and-await", title: "async and await", keywords: "promise pause", summary: "A function that pauses, while the rest goes on." },
          ],
        },
        {
          name: "Many things at once",
          about: "Save time by not waiting twice.",
          lessons: [
            { slug: "one-by-one-or-together", title: "One by one or together", keywords: "parallel sequential Promise.all await loop", summary: "Two loads: 500 ms, or only 300." },
            { slug: "promise-all-and-friends", title: "Promise.all and friends", keywords: "allSettled any race parallel", summary: "Four ways to wait for many promises." },
          ],
        },
        {
          name: "Pausing and cleaning up",
          about: "Keep a place, or let go of it.",
          lessons: [
            { slug: "generators", title: "Generators", keywords: "yield iterator next function*", summary: "A function with a bookmark." },
            { slug: "garbage-collection", title: "Garbage collection", keywords: "memory leak reachable WeakMap", summary: "An object is gone when no arrow leads to it." },
          ],
        },
      ],
    },
  ],
};
