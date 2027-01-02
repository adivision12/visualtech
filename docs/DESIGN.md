# Design

Written 2027-01-01, for the step from "a project with lessons" to a product.

## What other sites do

Home pages visited on 2027-01-01.

| Site | What it does well | What we took |
|---|---|---|
| [Brilliant](https://brilliant.org) | Real lessons in the first screen, and a reaction to each answer | Real lessons that play, and a reason after each answer |
| [Boot.dev](https://www.boot.dev) | "Write some code" before any login, three paths, one strong style | Three questions to answer on the home page |
| [roadmap.sh](https://roadmap.sh) | Every subject on one page, easy to scan | A roadmap with all subjects, ready or not |
| [AlgoMaster](https://algomaster.io) | Menu by goal, patterns as a list | A "Learn" menu and paths by goal |
| [VisualizeJS](https://visualizejs.com) | Short promise, "start here" | One clear start for each subject |
| [Scrimba](https://scrimba.com) | "Takes 2 min, no signup" | "Free. No login." |

Most of them are dark with coloured gradient words, and show user numbers and company logos. We have no such numbers,
so we show the lessons instead. We never invent users, quotes or logos.

## Our look

The first version had one bright colour for each subject (amber, sky blue, mint), thick edges and a face called Bit.
The owner said it looks like a game, and that was right. We looked again, at [DataCamp](https://www.datacamp.com),
[Educative](https://www.educative.io), [Linear](https://linear.app), [Stripe](https://stripe.com),
[GreatFrontEnd](https://www.greatfrontend.com) and [master.dev](https://master.dev). They share four habits:

1. White or nearly black pages, and dark navy or black text.
2. One strong colour, and only for the main action.
3. Thin lines and small corners. No thick edges.
4. The product itself is the picture.

So these are our rules:

- **One brand colour**, cobalt `--accent`. It marks the main action, links and the place where you are. All colours are in `app/globals.css`.
- **Lessons are dark panels on a white page**, like a screenshot of the product. In dark mode the page is dark too.
- **Inside a lesson, colour has a meaning:** blue is active, green is done, purple is a pointer or a name, red is broken. Texts
  of lessons name these colours, so change both together.
- **One typeface**, Geist, with weight 500 and 600. Geist Mono for code.
- **The guide sign** (`components/guide.tsx`), three bars from the logo, stands beside a sentence that explains a step.
- **Movement explains.** Lessons play and can be paused. Nothing else moves by itself.

## One screen

A visitor looks at the first screen of a laptop, about 1280 × 650. On 2027-01-02 the owner saw that the demo panel was
higher than that, and every lesson was too. So:

- **The first section fills the window exactly.** Nothing of the next section and no footer is visible at the bottom edge, at any
  window size. `FirstWindow` (words on the left, something to use on the right) does this for home, subjects, roadmaps, paths and
  interviews. Other pages put the class `first-window` around their head and their first section. In a lesson, the player fills
  the window, and "Mark as finished" starts below it.
- **The demo panel fits the first screen.** Tabs and the link are one row, the sentence and the pause button are one
  row, and the three examples are rather flat ones. They all take the same room, so nothing jumps (`features/home/shows.ts`, with a test).
- **The sentence and the buttons of a lesson are always on the screen.** They stand together at the bottom, also when the
  picture is higher than the window. On a phone this starts with the first press, because before it they would hide the picture.
  Opening "Watch" and every button bring the picture into view when a part of it is hidden (`lib/show-picture.ts`).
- **The program never decides the height.** Beside a picture it scrolls in its own place, and follows the line that runs.
- **Pictures use the width first.** On a wide screen, parts of a picture go into two columns (`features/tour/layout.ts`).
- **An arrow goes from edge to edge.** It never covers a text.

## Reach

- Every page has its own title, description and picture for shared links.
- Facts for search engines: courses, lessons and breadcrumbs (`components/structured-data.tsx`). No FAQ markup, because
  Google stopped showing it in 2026.
- "Share this lesson" on every lesson. "I want this" on every planned subject shows us what people need.
- Later: a link to one step of a lesson, lessons that other sites can embed, Google Search Console.
