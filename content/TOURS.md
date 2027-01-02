# Code tours

The lessons for React, Next.js, Node.js, TypeScript, SQL and the browser are **code tours**: a real program, and steps written by hand
that say what happens and change the pictures beside it. One lesson is one folder:

```
content/<subject>/<slug>/
  lesson.json    the texts, the pictures and the steps
  app.jsx        the program (React: always app.jsx with a default export called App)
  main.js        the program (Node.js). The first one in "files" runs, and may have another name
  page.tsx       one or more files (Next.js)
  main.ts        one or more files (TypeScript)
  query.sql      the questions, and setup.sql with the tables (SQL)
```

Good examples to read first: `react/use-state` (tree + screen), `nodejs/first-server` (flow + table),
`nodejs/node-event-loop` (lists), `nextjs/file-routing` (files + screen), `typescript/narrowing` (lists, with the
compiler), `sql/inner-join` (tables).

Check one lesson while writing it (takes a second):

```bash
ONLY=use-state node --test features/tour/tour.test.ts
```

The tests **run the real program** and compare it with the lesson:

- React (`"run": "react"`): the real React renders `app.jsx`. Every `click`, `type` and `wait` of the steps
  is done for real. What is printed and every screen must be the same, in the same order, for each of them.
- Node.js (`"run": "node"`): the program runs in real Node. Its output must be the `print` lines, in order.
- TypeScript (`"run": "typescript"`): the real compiler checks all files in strict mode. Every error it finds has to be in
  the lesson, on its line, with its words: `"error": "'price' is possibly 'null'."` (end with `…` to cut a long message,
  and only the first line of a message counts). `"hover": { "price": "string | number" }` says which type the compiler
  knows for a name on this line. It draws nothing, but the test checks it, so use it for every claim about a type.
  Files without JSX are also run in Node, and the output has to be the `print` lines. An error leaves the console when
  a step shows another file.
- SQL (`"run": "sql"`): a real SQLite database runs `setup.sql` and then `query.sql`. A table panel with the name of a real
  table has to start with its real rows. `"query": 2` says that in this step the panel `result` shows the answer of the
  second statement. Every statement with an answer needs such a step. The plan of an `EXPLAIN` goes
  into `print`, because it is too long for a table, and the test compares it there. INSERT and UPDATE count as statements too.
- The browser: a unit test has no browser, so every claim is checked by hand in a real one first.
- Next.js: a test cannot build an app, so every claim is checked by hand in a real Next.js app first.

## lesson.json

```jsonc
{
  "files": ["app.jsx"],            // shown in this order. The first one is the program that runs
  "run": "react",                  // "react", "node", "typescript", "sql", or leave it out
  "args": ["--name", "Asha"],      // only Node: the command line
  "panels": { },                   // the pictures, see below. Names are free: "tree", "screen", "queue" …
  "ideas": ["…"],                  // 3 to 4 key ideas, one sentence each
  "uses": [["Where you see it", "…"], ["Common mistake", "…"], ["…", "…"]],       // 3
  "interview": [["Question?", "Answer in 2 to 4 sentences."]],                       // 3, really asked ones
  "intro":   [["Title", "Text.", { /* changes */ }]],    // 2 or 3 steps: the idea, before anything runs
  "running": [["Title", "Text.", { }]],                    // 8 to 16 steps: the program runs
  "ending":  [["Title", "Text.", { }]]                     // 2 or 3 steps: what to remember
}
```

### What a step can change

| Name | Meaning |
| --- | --- |
| `line` | the line that matters now, `14`, or several, `[14, 18]` |
| `file` | shows another file of the lesson. It stays until the next `file` |
| `print` | what the program prints in this step: `"text"` or `["one", "two"]`. `"!TypeError: …"` for an error, also for one that nobody catches: the last print of a program that crashes |
| `click` | the person clicks on the button, link or checkbox with exactly this text |
| `type` | `["field text", "new text"]`: the person types. Field text is its value or placeholder |
| `wait` | so many ms pass (timers, loading). Needed by the tests whenever a timer has to run out. At least 3000 after a Suspense fallback, because React keeps it for a moment |
| `link` | `["tree", "screen", "commit"]`: something goes from one picture to another |
| `ask` | a question **answered by this step** (see below) |
| a panel's name | what changes in that picture |

One thing the person does (`click`, `type`, `wait`) starts a new part. Everything printed or drawn because
of it belongs to that step or the ones after it, until the next one.

### Questions

2 or 3 in each lesson, in `running` or `ending`, never on the first running step.
`{ "text": "…?", "options": ["a", "b", "c"], "answer": "b" }`. It is asked *before* the step is shown, while
the step before is still on the screen. So the title or text of its step must contain the answer in words,
and the step before must not give it away. Options: 2 or 3, at most 18 letters each (24 when there are 2).
Ask about things worth guessing: "How often does Counter render now?", "What is printed first?".

## The pictures

Every panel has a `kind`, and all can have a `"title"`. Use **1 or 2 panels**, rarely 3. On a phone they stand below
each other, and the whole picture may be at most 560 px high. On a wide screen the layout puts them in two columns by
itself, when that makes the picture shorter and every text still fits. The console appears by itself when something is printed.
A long line there goes on in the next one, so only single words have to be shorter than 27 letters.

Colours mean the same everywhere: **blue** = happens now, **green** = done or good, **red** = broken or bad,
**grey** = skipped or waiting, **purple** = a name or a label.

### `tree`: components, elements, modules, calls inside each other

```jsonc
"tree": { "kind": "tree", "title": "Components",
  "nodes": { "App": { "has": ["open: false"] }, "List": { "in": "App" }, "Item1": { "in": "List", "label": "Item", "tag": "client" } } }
// in a step:
"tree": {
  "on": ["App"], "done": ["List"], "bad": ["Item1"], "skip": ["List"],   // colours, for this step only
  "set": { "App": ["open: true"] },                  // the lines inside a node, until changed again
  "add": { "Modal": { "in": "App" } }, "remove": ["Item1"],
  "send": [["App", "List", "items"]],                // props go down; write ["List","App","onAdd()"] for a call up
  "notes": { "List": "renders again" }               // a small label under a node, for this step
}
```
`has` is for state and props. `tag` is a small label on top ("client", "server", "memo"). Keep it narrow:
at most 4 nodes beside each other (3 if they have more than a short name), and short names (about 24 letters in total on one level).

### `screen`: what the person sees in the browser

A list of lines. A list inside the list puts things beside each other.

`"# Title"`, `"plain text"`, `"[Button]"`, `"(text in a field)"`, `"- item"`, `"[x] done"` / `"[ ] open"`, `"@ link"`,
`"! error"`, `"~ Loading…"`, `"% image"`. Example: `["# Cart", ["Milk", "[Remove]"], "Total: 3"]`.
In a step: `"screen": [ …all lines again… ]`, or `{ "url": "shop.com/cart", "lines": [ … ] }`. New lines light up green.
At most 30 letters in a line, and about 6 lines.

For React lessons the screen is compared with the real page: `h1`–`h3` → `# `, `p`/`div` with only text → text,
`button` → `[ ]`, `input` → `(value or placeholder)`, `li` → `- `, a `label` with a checkbox → `[ ] `, `a` → `@ `,
`role="alert"` → `! `, `className="loading"` → `~ `, `img` → `% alt`, `className="row"` → beside each other,
and an `li` with a button inside becomes `["- text", "[Button]"]`. Use only these in `app.jsx`, no other classes or styles.
When a screen is only an illustration, give the panel `"sketch": true`, and it is not compared.

### `lists`: a call stack, queues, state, a cache, memory

```jsonc
"loop": { "kind": "lists", "lists": { "stack": "Call stack", "queue": "Waiting" },
  "rows": [["stack", "queue"]],            // which ones stand beside each other. A list alone in its row fills it from left to right
  "start": { "queue": ["job 1"] } }
"loop": { "stack": ["*main"], "queue": ["job 1", "~job 2"], "on": ["stack"] }   // the whole list again, only for lists that change
```
`"later": ["queue"]` hides a list until it has its first item.
Signs: `*` active (only this step), `+` done, `!` broken, `~` waiting. The same text in another list means the item
**moves** there, with an arrow. Use `"id|text"` when two items look the same or the text changes: `"a|count: 0"` → `"a|count: 1"`.
The sign comes before the id: `"!a|count: 1"`.
An item can only be in one list. Two beside each other: at most 15 letters. Three: at most 9. Alone in a row: 28.

### `time`: at the same time, or after each other

```jsonc
"time": { "kind": "time", "title": "Loading the page", "lanes": ["Posts", "Comments"], "end": 600 }
"time": { "now": 200, "bars": [["Posts", 0, 300, "query"]], "marks": [[200, "first paint"]] }
```
Bars stay. They fill up to `now`, and turn green when they are over. A fifth value makes a bar `"bad"` or `"faded"` (waiting).
Time only goes forward. A bar needs room for its text: about 1 letter for each 2.5 % of the whole time. At most 4 lanes. `"unit": "steps"` hides the numbers: use it when the lesson shows an order and the times are not real.

### `files`: folders and files

```jsonc
"files": { "kind": "files", "title": "Your project", "files": ["app/page.tsx", "app/blog/"], "labels": { "app/page.tsx": "/" } }
"files": { "add": ["app/blog/page.tsx"], "on": ["app/blog/page.tsx"], "bad": [], "labels": { "app/blog/page.tsx": "/blog" } }
```
At most 9 rows, folders included.

### `table`: rows of a database, headers, parts of a request

```jsonc
"users": { "kind": "table", "title": "users", "columns": ["id", "name"], "start": [["1", "Asha"]] }
"users": { "rows": [["1", "Asha"], ["2", "*Ben"]], "on": [1], "done": [], "off": [0] }   // numbers of rows. Signs work in a cell
```
On the smallest phone, all columns together have room for about 27 letters with two columns, 25 with three, 22 with four
and 21 with five. Signs do not count. At most 5 rows. Put the sign in front of the id: `"*a|text"`.
A sign in a cell stays until the rows are written again.
A table without rows stays blank. `"rows": []` clears it for the next answer. `"none": true` shows "no rows": only for an
answer that is really empty (and `"start": []` for a table that is really empty at the start).

### `flow`: parts of a system and the messages between them

```jsonc
"web": { "kind": "flow",
  "parts": { "browser": { "label": "Browser", "at": [0, 0] }, "server": { "label": "Node server", "at": [1, 0] }, "db": { "label": "Database", "at": [2, 0] } },
  "links": [["browser", "server"], ["server", "db"]] }
"web": {
  "send": [["browser", "server", "GET /"], ["server", "browser", "200"]],  // one after the other. A 4th value "bad" or "lost"
  "state": { "db": { "rows": ["a = 1"] } },   // also { "queue": ["1","2"] }, { "load": 0.7 }, { "count": 3 }. Stays until changed
  "on": ["server"], "off": ["db"], "down": ["server"], "hot": ["server"], "notes": { "server": "port 4000" }, "add": ["db"], "cut": ["server", "db"]
}
```
At most 3 columns. The place is `[column, row]`; half rows such as 0.5 are fine. The icon comes from the label
(Browser, User, Phone, Server, Database, Cache, Queue, Worker, Router, CDN, Email, Thread, Engine, Disk, Session, Attacker, and any file
name such as cart.js). Message texts: at most 14 letters.

## How to write

The reader is a young developer, and English is often their second or third language.

- **Simple English.** Short sentences, everyday words, present tense, "you". No idioms, no jokes, no "simply" or "just".
  Explain a technical word the first time. No em dashes. No exclamation marks.
- Title: at most 50 letters, says what happens ("Counter renders again"). Text: at most 150 letters, says **why**, and never
  only repeats the title. It ends with a full stop.
- Every step should change a picture or the active line. The picture has to show the point: things move, change colour,
  appear or disappear. If the picture could stay the same for three steps, the picture is the wrong one.
- One lesson teaches **one** idea. Show the wrong way first when people really make that mistake, and then the right way.
- The program: at most 24 lines (30 is the limit), lines at most 52 letters, real names (cart, user, message), no `foo`.
  It prints so that the output is a surprise worth guessing. Comments only when needed.
- Everything must be **true** for React 19.3, Next.js 16.5 and Node.js 24. Check it: run it, and read the official documentation.
  Never write from memory when you can check. Nothing old: no class components, no `componentDidMount`, no Pages Router.
- Interview questions are ones that are really asked. The answer is what a good candidate says, in simple words.
- Never use real companies as bad examples, no invented numbers that sound like facts ("40 % faster").
