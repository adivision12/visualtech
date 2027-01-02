# Roadmap

Noted 2027-01-02. Ready: 289 lessons. That is 97 for DSA, each in JavaScript, Python, Java and C++, 35 for JavaScript,
15 for TypeScript, 14 for the browser, 30 for React, 23 for Next.js, 32 for Node.js, 14 for SQL and 29 for system design.
Planned in the catalog: 53.

[The product plan](PRODUCT_PLAN.md) explains the goal and each step.

## Next

1. **Put it online:** done, at [visualtech-two.vercel.app](https://visualtech-two.vercel.app). Still open: Google Search
   Console, feedback from 5 to 10 people, and a check in Safari and Firefox. See [going online](GOING_ONLINE.md).
2. **Predict, then see:** a lesson pauses and asks "what happens next?". Built in 117 lessons for DSA, JavaScript and
   system design, and in all 128 code tours, with a switch to turn it off. [The plan](PREDICT_PLAN.md).
3. **JavaScript:** 35 lessons are ready, from values and references to the event loop. [The plan](JAVASCRIPT_PLAN.md).
4. **Paths and revision:** done. Three roadmaps for a job, and paths for interviews and single subjects (`lib/paths.ts`).
   "Revise today" is in `lib/progress.ts`. Left for later: two sorting algorithms that race on the same numbers.
5. **A real product, not only lessons:** home page, subject pages, roadmaps and theme. [The design](DESIGN.md).
   Some content is still missing: [left to update](LEFT_TO_UPDATE.md).
6. **React, Next.js, Node.js, TypeScript, SQL and the browser:** built as code tours, with interview questions on one
   page for each subject. [How to write one](../content/TOURS.md).
   The order of the other subjects is in `lib/coming.ts`.
7. **AI, small and optional.**
8. **Words people search for, but no lesson has:** OAuth, GraphQL, Prisma, file upload, logging, tsconfig, `satisfies`.
   Good candidates for the next small lessons.
9. **What people open most**, or the lessons that are planned already: distributed systems and data at scale (15),
   case studies (8), trees and graphs (22), dynamic programming (8).

## Later

- **Your code (paused):** learners run and test their own solution. See [the plan](your-code-plan.md)
  and [phase 1](your-code-phase-1.md). Steps 1 and 2 of 5 are built.
  The plan lists what Java and C++ would need from a server.
