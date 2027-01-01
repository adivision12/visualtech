# Phase 1 of "Your code"

**Status:** paused on 2027-01-01 after step 2, to add more languages to the lessons first. Look at what is built:
run `npm run dev` and open `/your-code-preview`. The whole idea is in [the plan](your-code-plan.md).

**The question this phase answers:** can we draw code we have never seen, well enough that it helps?

## What a learner can do

In "Try it yourself", next to today's **Your input**, there is a new tab **Your code**:

```text
[ Your input ] [ Your code ]

  function findMaximum(values) {        Return the biggest number.
    |                                   values: 1 to 8 numbers
  }
  [ Run my code ]  [ Start again ]

  ✗ Wrong for [-3, -1]. Expected -1, your code returned 0.   [ Watch it fail ]
  ─────────────────────────────────────────────────────────
  the stage, your own code with the current line, the variables
```

- **Correct:** "Passed 60 tests", and the code plays on the example.
- **Wrong:** the failing input, both answers, and "Watch it fail".
- **Does not run:** the error and its line, in plain words.
- **Endless loop:** stopped after 2 seconds, with the steps so far.

## The 3 lessons

| Lesson | Why this one | What it tests |
|---|---|---|
| Find the maximum | The simplest loop | One pointer, one remembered value |
| Move zeroes to the end | Changes the array itself | Two pointers, moving blocks |
| Maximum subarray | The best answer is not the last one | Two remembered values, negative numbers |

Each has one correct answer per input, so comparing answers is fair.

## Left out

Other lessons, other languages, hints about *why* code is wrong, finding the smallest failing input,
speed comparison, sharing, accounts. Phones must work, but are not polished yet.

## Steps

Each step ends with something to look at. We stop at step 2 if the drawing does not help.

1. **Record:** turn code into a list of steps (line and variables). Tested without any page.
2. **Draw:** turn recorded steps into the pictures the stage already draws. Try it on 5 different
   solutions per lesson, right and wrong. **You look at the result and decide if we go on.**
3. **Run safely:** the code runs in a worker inside a closed-off frame. It cannot reach the page,
   the saved progress or the internet, and can be stopped at any time.
4. **Judge:** the example, hand-written edge cases, then random inputs: 60 in total. The random inputs
   move out of `lessons.test.ts`, so the page and the tests share them.
5. **Editor and results:** the tab, the messages, and saving the code in the browser.

New code goes into `features/your-code`. Lessons opt in with a short entry: the first line of the
function, the task and the edge cases. Nothing changes for other lessons.

## New packages

| Package | For | License |
|---|---|---|
| `codemirror`, `@codemirror/lang-javascript` | The editor | MIT |
| `acorn` | Reading the code | MIT |

These are the first packages besides Next.js and React that learners download. They load only when
the tab is opened.

## Done when

- [ ] 5 correct solutions per lesson pass, including ones written differently from ours.
- [ ] 5 wrong solutions per lesson fail, and each shows an input you can watch.
- [ ] An endless loop never freezes the page.
- [ ] Learner code cannot read saved progress or send anything. A test proves it.
- [ ] Keyboard users can leave the editor.
- [ ] Other pages download nothing extra.
- [ ] It works in Chrome, Safari and Firefox.

## Risks

| Risk | What we do |
|---|---|
| The drawing is correct but hard to follow | Step 2 comes early, before the expensive parts |
| The closed-off frame behaves differently in Safari | Try it at the start of step 3 |
| A wrong solution passes all tests | Edge cases by hand, and we say "passed 60 tests", not "correct" |
| The learner changes the array but returns nothing | The task text asks for a returned array, and the message says so |

## Decided (all yes, as suggested)

1. **Are these 3 lessons right?** I suggest yes.
2. **May the shown solution stay one click away, on the "Algorithm" tab?** I suggest yes. Hiding it
   would not stop anyone, and learners who are stuck need it.
3. **Keep the learner's code after a reload?** I suggest yes, in the browser only.
4. **May I add the 3 packages?**
