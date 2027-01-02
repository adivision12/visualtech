# Code tours

Lessons for React, Next.js, Node.js, TypeScript, SQL and the browser: a real program, and steps that explain it with pictures.
How to write one is in [content/TOURS.md](../../content/TOURS.md).

| File | Job |
|---|---|
| `panels.ts` | The pictures a lesson can use, and how a step changes each of them |
| `tour.ts` | Turns `lesson.json` into steps |
| `layout.ts` | Places the pictures for a width, beside each other or below each other |
| `views/` | Draws each picture |
| `tour-picture.tsx`, `watch-tour.tsx`, `tour-page.tsx` | The moving picture, the player around it, and the page |
| `live-demo.tsx` | Runs the React program of the lesson on the page |
| `check-lesson.ts` | The rules each lesson has to follow |
| `real/` | Only for tests: runs the program with the real React, Node.js, SQLite or TypeScript compiler and returns what came out |

To add a picture, add its type and its step in `panels.ts`, its size in `layout.ts`, and its drawing in `views/`.

`ONLY=use-state node --test features/tour/tour.test.ts` checks one lesson.
