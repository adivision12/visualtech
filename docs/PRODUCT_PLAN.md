# Product plan

**Status:** written 2027-01-01. Step 1 is approved and in progress. The other steps are proposals.
The current order is in [the roadmap](ROADMAP.md).

## Goal

VisualTech shows how tech works, step by step, for people who learn by seeing. It is also a resume
project, so it should show the whole way from a problem to something people use, at almost no cost.

**First audience:** developers with 0 to 3 years of experience who prepare for interviews.

## Where we stand

| Strong | Missing |
|---|---|
| 97 DSA lessons in 4 languages, every program tested | It is not online, so nobody can use it |
| 29 system design lessons, 4 of them case studies | Lessons are mostly watched, learners rarely have to think |
| One animated stage that every lesson shares | No way to share a lesson at a certain step |
| Runs on the learner's own input | No path: 126 lessons, but no "start here, then this" |
| Works without login or server costs | No search engine setup, no feedback button |

## Similar sites, read on 2027-01-01

| Site | What it offers | What we can learn |
|---|---|---|
| [VisuAlgo](https://visualgo.net/en) | Algorithms with your own input, and training tests | Tests next to the pictures |
| [VisualizeJS](https://visualizejs.com) | 45 topics: JavaScript, React, backend, AI. Theory and interview questions on each page | Interview questions in every lesson |
| [VisualJS](https://www.visualjs.in) | 85 JavaScript chapters, daily streaks, and a tool that runs pasted code | A path from zero, and a reason to return |
| [react.gg](https://react.gg/visualized) | React explained in moving pictures, sells a course | One free page that people share |
| [Overload](https://github.com/Hbsnippet/0verload) | System design playground with outages | Let learners break something |

Visual JavaScript lessons already exist, so JavaScript alone does not make us special. Our difference:

1. DSA, system design and JavaScript in one place, in one style.
2. **Predict, then see:** the learner answers before the animation shows it.
3. Code in 4 languages that is really tested.

Why prediction: a [review of 24 studies](https://www.academia.edu/15636659/A_Meta_Study_of_Algorithm_Visualization_Effectiveness)
found that how students use an algorithm animation matters more than what it shows. Studies of
prediction questions alone are mixed, so we should try it on a few lessons first.

## Steps

Small = a few files. Medium = a new part of the site. Large = many lessons.

### 1. Put it online (small)

- Git and a GitHub repository. Online hosting and a resume link both need it.
- Sitemap, a picture for shared links, a page title and description for each lesson.
- Check Safari, Firefox and real phones.
- A "Something wrong?" link on each lesson. An about page that tells the story of the project.
- Show 5 to 10 people, and write down where they get stuck.

### 2. Predict, then see (medium)

- The lesson pauses: "What happens next?" with 2 to 4 answers, then plays on.
- DSA questions can come from the steps we already record, such as "swap or keep?". So they also
  work with the learner's own input.
- 3 interview questions at the end of a lesson, as text in the content files.
- "Copy link to this step", with the input in the address.
- Trial: 3 lessons, then all.

### 3. JavaScript (medium to start, then large)

- Start with 3: event loop, closures, `this`. Then hoisting, scope chain, promises, async/await,
  prototypes, values and references, debounce and throttle, event delegation, garbage collection.
- A call stack, both queues and the console already fit our stage, also at phone width.
  Objects in memory with arrows need one new drawing.
- Only JavaScript code is shown here, without the language switch.

### 4. Paths and revision (small to medium)

- Paths made of existing lessons: "DSA from zero", "Frontend interview", "System design in 2 weeks".
- "Revise today": finished lessons come back after 1, 3, 7 and 21 days. Saved in the browser.
- Side by side: two sorting algorithms race on the same numbers.

### 5. React (large)

- State and re-render, keys, `useEffect`, batching, memo, context, server components.
- Needs one new drawing: a tree of components that light up when they render.

### 6. AI, small and optional (medium)

See "AI" below.

### 7. Choose by what people open (large)

- **The browser:** from HTML to pixels, caching, cookies, CORS. Uses both stages.
- **Next.js and Node.js:** static or server pages, caching, middleware, streams. Mostly messages between
  browser and server, so the system design stage fits.
- **Git:** commits, branches, merge, rebase. Uses the graph drawing.
- **SQL:** joins, indexes, transactions. Uses boards.
- **How AI works:** tokens, embeddings, attention, RAG.
- The 53 DSA and system design lessons that are planned already.

## Is it right to keep everything in the code base?

Yes, for lessons. Today that is 517 files and 2 MB, and every page is built in advance, so it is fast and
free to serve. Git also gives every lesson a history. Several hundred lessons are still fine.

| When this happens | Then add |
|---|---|
| Learners want progress on several devices | Login and a small database, only for progress |
| Other people write lessons often | An admin page or a content system |
| Learners save notes or solutions | The same small database |

One change is needed before JavaScript: a general lesson format, so that a new subject is a folder of
content and a set of small programs, not a copy of the DSA code.

## AI

**Rule:** the lesson is always right without AI. AI explains, it never draws steps or judges answers,
because it can be wrong.

| Idea | Cost | Advice |
|---|---|---|
| Draft quiz questions and texts while writing lessons, checked by us | Nothing while running | Start here |
| "Ask about this step": the question goes out with the code, the step and the variables | About $0.35 for 1,000 questions | The one to build |
| Interview practice on a case study: AI asks, the learner answers | Higher, long chats | Later, if people ask |
| Make a lesson from any code with AI | High, and often wrong | No |

- The estimate assumes Claude Haiku 5.5 at $0.10 for 1 million tokens in and $0.50 out
  ([prices](https://platform.claude.com/docs/en/about-claude/pricing)), with 2,000 in and 300 out per question.
- **Gemini** has a free tier, but on it questions are
  [used to improve Google's products](https://ai.google.dev/gemini-api/docs/pricing). We would have to tell learners.
- **AI inside Chrome** is free and private, but it needs a strong computer with 22 GB of free space and does
  [not work on phones](https://developer.chrome.com/docs/ai/get-started). Only useful as an extra.
- The key stays on the server. Needed from day one: a daily limit per visitor, prepaid credit with a
  fixed maximum, and a clear message when the limit is reached.

## Cost

| Part | Cost |
|---|---|
| Hosting | Free. Vercel's free plan is for [personal or non-commercial use](https://vercel.com/legal/terms), with [100 GB of traffic and 1 million requests a month](https://vercel.com/docs/plans/hobby) |
| Own domain | Optional, a yearly fee |
| AI | Optional, $5 of prepaid credit is about 14,000 questions by the estimate above |
| Database | None for now |

If the site ever earns money, for example with ads, it has to move to a paid plan or another host.

## What we leave out

- **Editor for Java and C++:** needs a protected server. Too costly and risky for now.
- **Login, comments, leaderboards:** much work, and only useful with many users.
- **Every technology at once:** a few deep lessons are worth more than many thin ones.

The JavaScript editor needs no server, because it runs in the learner's browser, and 2 of its 5 steps are
built. It stays paused, but it would fit well after step 3.

## How we know it works

- 10 people finish at least 3 lessons without help.
- People come back in the second week.
- Someone shares a lesson without being asked.
