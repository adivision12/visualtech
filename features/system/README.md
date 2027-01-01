# System design lessons

This folder draws the lessons. The lessons themselves are in
[`content/system-design`](../../content/system-design/README.md), one file each.

| File | Job |
|---|---|
| `lessons.ts` | Reads a lesson file. Server only |
| `check-lesson.ts` | Finds mistakes in a lesson file and says where they are |
| `system.ts` | The types, and turning a lesson into steps |
| `layout.ts` | Places the parts and links |
| `system-picture.tsx` | Draws one moment |
| `part-display.tsx` | Draws the small display of a part |

`system.test.ts` checks that every step fits its diagram and that texts fit on a phone.

A new field in lesson files needs a change in `system.ts` and in `check-lesson.ts`.
