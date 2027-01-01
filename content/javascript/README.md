# Writing a JavaScript lesson

One folder per lesson, named after the last part of its address. It holds real programs and
`lesson.json`. List the lesson in `lib/catalog/javascript.ts` with a title and a summary.

The steps are not written by hand. `features/javascript/run.ts` runs each program and records what
happens, with a text for each step. `npm test` runs the same files in Node and compares what they print.

| Name | What it is |
|---|---|
| `drawing` | `engine`: call stack, timer, queues. `memory`: names, objects, functions and arrows. `time`: events and timers on a line. `page`: elements and a click |
| `page` | Only for `page`: the elements, each with `id`, `tag`, and maybe `text` and `children`. The program uses them by their `id` |
| `showsAll` | Only for `memory`: also shows names whose line has not run yet |
| `ideas`, `uses` | The texts on the Overview page: key ideas, and where it matters in real code |
| `intro`, `ending` | The steps of "The idea" and "Remember", as `[title, text]` |
| `versions` | The programs of "Try it yourself". The first one is also "Understand visually" |

A version has a `file`, a `label` for its button, and `options`: what it might print, in order. The
right one must be among them. `comments` is optional and changes steps, from first to last:

```json
["Print C", { "reason": "A better text for this step.", "ask": { "text": "Who goes first?", "options": ["B", "C"], "answer": "C" } }]
```

The first part is the title of the step. The same title later in the list means the next step with it.

- Programs run as modules, so `this` is `undefined` outside a call.
- Keep programs under about 16 lines, and lines under 50 characters, for phones.
- With `time`, a `setTimeout` of the program itself is something the user does, and one inside a function is a bar.
- Two timers must not end at the same time, because their order is not fixed.
- Node cannot run `page` programs. Run a new one in a browser, and add its output to `inBrowser` in the tests.
- The runner knows only what the lessons need so far. Anything else stops the build with the line number.
  Statements are in `run.ts`, and array functions, `Object`, `Promise` and others in `interpreter/library.ts`.
