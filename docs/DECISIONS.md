# Decisions

One entry per decision, newest first. Read this before changing how something works, and add an
entry when a choice would be hard to guess from the code. Copy this format:

    ## YYYY-MM-DD: Title

    - **Decision:** what we chose
    - **Why:** the reason
    - **Alternatives:** what we rejected, and why

## 2027-01-01: JavaScript lessons are run by our own interpreter

- **Decision:** `features/javascript/run.ts` runs the small part of JavaScript that the lessons use, and records
  each step. It runs while the site is built, so the browser only gets the steps.
- **Why:** queues, closures and `this` are invisible to the running program, so rewriting the code, as "Your code"
  does, cannot show them. A new lesson is now a program and some texts. Tests compare it with Node.
- **Alternatives:** writing every step by hand, which is slow and easy to get wrong. A full interpreter from npm,
  which is much larger and does not say what to draw.

## 2027-01-01: DSA lessons are split into content and programs

- **Decision:** texts, costs and examples are in `content/dsa`, and the code of all four languages is in
  `content/code`. `features` keeps the programs that record the steps, with the texts of each step.
- **Why:** content can change without touching a program, and all lessons now have the same form. It can
  move to a database or an admin page later by changing one loader, `lib/dsa-content.ts`.
- **Alternatives:** moving the step texts too. They depend on the learner's numbers ("9 > 4, new max"), so
  they would need a small language of their own inside the files, which is harder to read and to check.

## 2027-01-01: Four languages, one animation

- **Decision:** DSA lessons show JavaScript, Python, Java and C++. The other three are files in `content/code`,
  with marks that link their lines to the JavaScript lines. The choice is saved in the browser.
- **Why:** learners come with different languages. Real files can be run, so `npm run test:code` compares
  every answer with the JavaScript one.
- **Alternatives:** translating automatically, which gives unnatural code. An animation per language, which
  would be four times the work. Six languages at once: C# and Go can follow when someone asks for them.

## 2027-01-01: The editor waits

- **Decision:** "Your code" stops after step 2 of phase 1. Languages for the shown code come first.
- **Why:** every learner reads the code, but fewer will write their own.
- **To continue:** [the plan](your-code-plan.md) lists what is missing, also for Java and C++.

## 2027-01-01: Learner code is recorded by rewriting it

- **Decision:** `acorn` reads the code, we add a call before each statement, and the browser runs the result.
- **Why:** it is the real JavaScript of the browser, so the answer is always the one the code really gives.
- **Alternatives:** our own interpreter, which would be slower and would miss parts of the language.
- **Rule for the texts:** they state what happened, never why. We cannot know what a learner meant.

## 2027-01-01: No database yet

- **Decision:** lessons are files in the project, and finished lessons are saved in the browser.
- **Why:** nobody creates data on our side. Files are fast, free and easy to test.
- **Alternatives:** a database. Add one when users create data: accounts, progress on several
  devices, saved solutions, or an admin page for other authors. Lessons can stay files even then.

## 2027-01-01: DSA animations stay in code

- **Decision:** `features/trace/lessons` stays TypeScript.
- **Why:** each animation is a program. It also runs on the learner's own input, and a test compares
  it with the code shown on the page.
- **Alternatives:** storing finished steps as data. That would break "Try it yourself". The texts
  around the animation are data, see below.

## 2027-01-01: System design lessons are data files

- **Decision:** one JSON file per lesson in `content/system-design`. `features/system` only draws them.
- **Why:** these lessons were already pure data. Now a text can be changed without touching code.
- **Alternatives:** TypeScript files, which mix writing and programming. Markdown, which does not
  suit steps with messages and states. A checking library such as Zod, because our own check is
  short and needs no new package.
- **Cost:** TypeScript cannot check JSON. `features/system/check-lesson.ts` does it instead, and a
  mistake stops the build with the exact place.

## 2026-12-29: "Your code" runs in the browser, JavaScript first

- **Decision:** learners' code will run in their own browser. Start with 3 array lessons.
- **Why:** no server to pay for or protect. See [the plan](your-code-plan.md).
- **Alternatives:** running code on a server, which needs strong protection. It may be needed for
  languages other than JavaScript and Python.

## 2026-12-29: Case studies grow one problem at a time

- **Decision:** a case study starts small, and a part is added when something goes wrong.
- **Why:** learners see why each part exists. At most 9 parts, so it stays readable on a phone.
- **Alternatives:** showing the finished design at once, which is hard to follow.

## 2026-12-28: Lively pictures instead of plain boxes

- **Decision:** all lessons share one animated stage with arrows and moving blocks.
- **Why:** the first version, with still boxes, was too simple to explain anything.
- **Alternatives:** a drawing per lesson, which would be too much work to keep consistent.

## 2026-12-28: No login, progress in the browser

- **Decision:** finished lessons are saved in the browser.
- **Why:** anyone can start at once, and we store nothing about them.
- **Alternatives:** accounts, which need a database. Progress does not follow a learner to another device.

## 2026-12-28: A lesson explains first, trying comes second

- **Decision:** a lesson opens on the algorithm, then "Understand visually" plays by itself, then
  "Try it yourself".
- **Why:** learners want to understand before they do something.
- **Alternatives:** starting with input fields, which asked for work too early.

## 2026-12-28: TypeScript

- **Decision:** TypeScript in strict mode.
- **Why:** many lessons share the same formats, and mistakes show up before the page runs.
- **Alternatives:** JavaScript, which is quicker to start with but finds these mistakes later.

## 2027-01-01: Git, GitHub and Vercel

- **Decision:** the project uses Git. The code goes to GitHub and the site to Vercel's free plan.
- **Why:** hosting updates by itself on every push, and a resume needs a link to the code. Vercel makes Next.js,
  so nothing has to be adapted.
- **Alternatives:** Cloudflare, also free and without the non-commercial rule, but it needs an adapter.
- **Replaces:** "No Git for now" from 2026-12-28.

## 2027-01-01: Feedback through GitHub issues

- **Decision:** the feedback link opens a GitHub issue that is already filled in.
- **Why:** no server, no database and no spam filter.
- **Cost:** visitors need a GitHub account. `FEEDBACK_URL` can point to a form instead.

## 2027-01-01: One speed for all lessons

- **Decision:** six speeds from 0.5× to 3×, all visible. The choice is kept in the browser, like the code language.
- **Why:** the first version was one small button that changed on each press, and it was not found.
- **How:** the waiting time and every movement use the same factor (`--pace`), so a movement always ends before the next step.

## 2027-01-01: The output is under the code, but closed

- **Decision:** every program has "Show output" under its code, with the reason of each line after `//`. Algorithms also
  show their example input, which is always visible.
- **Why:** the output in the animation comes and goes. Closed, because a learner may want to think first.
- **How:** nothing is written by hand. The lines and reasons come from the same steps as the animation.
- **Without it:** system design has no code, and stack, queue and linked list have many small actions instead of one answer.

## 2027-01-01: Paths and revision without login

- **Decision:** a path is only an ordered list of lessons that exist. Finished lessons come back after 1, 3, 7 and 21 days.
- **How:** the browser saves, for each finished lesson, how often it was revised and the day it was last seen. The older
  format, a list without days, is still read. Those lessons are due at once, at most 5 shown at a time.
- **Cost:** progress stays on one device, and is lost when the browser's data is deleted.

## 2027-01-01: Pages about the product, and dummy data

- **Decision:** each subject has a page that says why, for whom and how, before its levels. The texts are in `lib/landing.ts`.
- **Dummy data:** missing links and facts are in `lib/to-update.ts` and [left to update](LEFT_TO_UPDATE.md). The footer leaves out an empty link.
- **Why:** a wrong link or an invented number costs more trust than an empty place.

## 2027-01-01: One brand colour

- **Decision:** white pages, navy text, cobalt for actions. No colour for each subject, and no character with a face.
- **Why:** three bright colours looked like a game. Professional platforms use one colour, so the lesson gets the attention.
- **Cost:** subjects are told apart by name and icon only.

## 2027-01-01: React, Next.js and Node.js are "code tours"

- **Decision:** a lesson is a real program plus steps that we write by hand. Each step changes pictures that stand beside
  each other: a component tree, a small browser, lists, a time line, files, tables, or servers with messages.
  See [the guide for writers](../content/TOURS.md).
- **Why not record the steps, like in DSA:** a run of React has hundreds of moments, and only a few explain the idea.
- **How it stays true:** tests run each React program with the real React in a small fake page, click where the lesson clicks,
  and compare every screen and every console line. Node.js programs run in Node.js. Next.js cannot run in a unit test,
  so its claims were checked in a real app.
- **Express:** it is not a dependency of this site. Tests use a small stand-in with the same rules (`features/tour/real/express`).
- **Cost:** a wrong sentence in a step is not found by a test. Somebody has to read it.

## 2027-01-01: Roadmaps for a job are paths

- **Decision:** "Frontend developer", "Backend developer" and "Full stack developer" are paths in `lib/paths.ts`, and
  `/roadmap` draws their parts as one line. A path can only name lessons that exist, so a roadmap never shows an empty place.
- **Cost:** HTML and CSS are missing on the frontend roadmap. The page says so and names MDN.

## 2027-01-01: TypeScript, SQL and the browser are subjects too

- **Decision:** three more subjects with the same engine, because a roadmap for a job is not complete without them.
- **How it stays true:** the real TypeScript compiler checks each TypeScript lesson, with every error message and every
  type that a step names. Each SQL lesson runs on SQLite, which is a part of Node.js. What the browser does was
  observed in real browsers, because a unit test cannot see it.

## 2027-01-01: Interview questions are collected from the lessons

- **Decision:** `/react/interview` and the same page for the other technologies. The questions stay in the lessons, and
  `lib/interview.ts` only collects them. The practice mode asks them in a new order each time.
- **Why:** one place for each answer, and every answer can link to the lesson that shows it.
- **Without it:** DSA, JavaScript and system design have no questions in this form yet.
