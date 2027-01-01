# Plan: "Your code"

**Status:** paused on 2027-01-01, to add Python, Java and C++ to the lessons first. Steps 1 and 2 of
[phase 1](your-code-phase-1.md) are built: run `npm run dev` and open `/your-code-preview`.

**To continue:** read this page, then build step 3 of phase 1 (running the code safely).

## Goal

A learner writes their own solution, sees it run on the stage, and gets the smallest input that
breaks it, played back step by step.

- **Pass:** watch your own code run, and see how many steps it used.
- **Fail:** the failing input, expected and actual answer, and "Watch it fail".
- We show *where* the answer is wrong. We do not promise *why*: a learner may use another method
  than ours, so the two runs cannot be compared line by line.

## Where it goes

In "Try it yourself", as two tabs: **Your input** (today's form) and **Your code**. The editor
starts with only the first line of the function. The solution stays hidden.

## How it works

1. **Editor:** the learner's text.
2. **Recorder:** parses the code and adds a call before each statement, which notes the line and a
   copy of the variables. The same call counts steps and stops endless loops.
3. **Sandbox:** runs it in a Web Worker inside a sandboxed iframe, without `allow-same-origin`. The
   page can stop the worker at any time.
4. **Judge:** compares the answer with the one from the lesson's shown code.
5. **Drawer:** turns recorded variables into the `Scene[]` the stage already draws.

| Need | Choice | Why |
|---|---|---|
| Language | JavaScript first | Runs in the browser, no server |
| Editor | CodeMirror 6 | Lighter than Monaco, better on phones |
| Parser | Acorn | Worked in the experiment, about 58 KB compressed |
| Saved code | Browser storage | No login |

All of it loads only when the tab is opened.

## Which languages a learner can write

The editor needs a language choice, like the one above the shown code. It offers only languages that
really run. Add them in this order:

| Language | Where it runs | What is missing | Effort |
|---|---|---|---|
| JavaScript | In the browser | Steps 3 to 5 of phase 1 | Small |
| Python | In the browser, with Pyodide (Python built for browsers) | A large first download, and a recorder that uses Python's own `sys.settrace` | Medium |
| Java, C++ | On a server | Everything in the list below | Large |

What a server for Java and C++ needs:

1. **A closed box for every run.** Strangers send us programs. Each one runs in its own container with
   no internet, no access to other files, and limits on time, memory, processes and output. This is the
   hardest part, and a mistake here puts the whole server at risk.
2. **A queue**, so that many learners at once do not overload the machine.
3. **Limits per person**, which probably means accounts. Otherwise one script can use up everything.
4. **A recorder per language.** For Java, its debugging interface or rewritten code. For C++, rewritten
   code. Each has to give the same list of steps as `features/your-code/recorder.ts`.
5. **The judge in each language.** `tests/code` already calls our own Java and C++ programs with
   random inputs, so this part has a start.
6. **Money and care:** a machine that is always on, monitoring, and security updates.

Look at ready-made, open source code runners before building one. They run code, but do not record
steps, so point 4 stays our work.

A cheaper middle step: judge Java and C++ on the server, and only show passed or failed, with no animation.

## Problems found while building steps 1 and 2

- While a helper function runs, the variables of the function that called it are not drawn.
- Only 3 boxes and 3 arrays fit on the stage. The rest is in the variable table.
- A built-in function like `sort()` is a single step.
- Code with nested loops or recursion gives many steps: 69 for 4 numbers with divide and conquer.
- The preview runs code in the page itself. That is only acceptable while developing.

## What the project already has

- The shown code of each lesson is the correct answer to compare with.
- `input`, `check` and `harness` in `features/trace/lesson.ts` describe valid inputs and how to call the code.
- `features/trace/random-input.ts` creates random inputs.
- The stage, the player and the code panel can be used as they are.

## Experiment (2026-12-28, a throwaway script)

- 85 of 85 lessons in `features/trace` gave the same answer with the recorder added.
- Recorded steps for the example input: 23 in the middle, 168 at most. 24 lessons had more than 40.
- 703 deliberate bugs: the example alone caught 478, 60 inputs caught 601. Some of the other 102 do
  not change the answer. The rest need hand-written edge cases.
- Weakest inputs: `search-rotated-array`, `jump-search`, `kmp-search`.
- Not tried: the editor, the sandbox, and drawing unknown code.

## Drawing rules to start with

- An array becomes a row of blocks. An array of arrays becomes a table.
- A variable used as an index, like `i` in `nums[i]`, becomes a pointer.
- A value that changed lights up.
- The text only states facts: "`best[2]` changed from 0 to 9".
- Anything else goes in the variable table.

## Problems to expect

| Problem | Plan |
|---|---|
| Endless loop | Step limit, and stopping the worker |
| Several correct answers, like topological sort | A checker of its own for those lessons |
| Thousands of steps | Judge all inputs, draw only a small one |
| Correct but slow code | Compare step counts on a bigger input, as a hint |
| Trees, graphs, linked lists | Phase 4, because objects are harder to draw |
| Phones | It has to work, but design for desktop first |
| Sharing code | Needs a security review first |
| Sorting, searching, stack, queue, linked list | They do not use `features/trace` and need extra work |

## Phases

1. **Small but complete:** 3 array lessons with editor, safe run, tests and playback.
   Done when correct code passes, wrong code shows a failing input you can watch, and an endless
   loop never freezes the page.
2. **Better failure help:** smallest failing input, named edge cases, clear error messages.
3. **More lessons:** other arrays, strings, stacks and tables.
4. **Harder shapes:** linked lists, trees, graphs and sorting.
5. **Extras:** Python, speed hints, sharing.

Phase 1 decides if we go on: it tests the biggest risk, drawing code we have never seen.
