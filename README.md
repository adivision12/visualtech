# VisualTech

A visual learning platform where beginners learn DSA, JavaScript, TypeScript, the browser, React, Next.js, Node.js, SQL and system design by seeing each step.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal.

## Checks

```bash
npm test
npm run lint
npm run build
npm run test:code   # runs every lesson's Python, Java and C++ code, needs a JDK and a C++ compiler
npm run test:site   # visits every page of the built site
```

## Folders

| Folder | Job |
|---|---|
| `app` | Pages and routes, with little logic |
| `components` | Shared UI |
| `content` | What the lessons say and show: texts, examples, and code in four languages |
| `features` | One folder per topic: the programs that make the steps and draw them |
| `lib` | Shared helpers with no UI, and the catalog of all lessons |
| `tests` | Checks of the whole built site and of the code in other languages |
| `docs` | Roadmap, plans, decisions, and [what is left to update](docs/LEFT_TO_UPDATE.md) |

## Adding a lesson

1. List it in the file of its subject in `lib/catalog`. Its page, menu entry and address appear by themselves.
2. Add its content under the same slug:
   - JavaScript: a folder with programs and texts in `content/javascript`. [How to write one](content/javascript/README.md).
   - React, Next.js, Node.js, TypeScript, SQL, the browser: a folder with a real program and the steps that explain it, in `content/react` and so on. [How to write one](content/TOURS.md).
   - System design: one file in `content/system-design`. [How to write one](content/system-design/README.md).
   - DSA: its texts in [`content/dsa`](content/dsa/README.md), its code in four languages in [`content/code`](content/code/README.md), and the program that records its steps in `features/trace/lessons`.
3. For DSA, run `npm run test:code`. It runs the code in every language.
4. Run `npm test`. It runs the code shown on the page and compares it with the animation.
