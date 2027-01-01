# JavaScript lessons

**Status:** built. 35 lessons: 13 Basics, 13 Intermediate and 9 Advanced. Still missing: the event loop and the screen.
[How to write one](../content/javascript/README.md).

## Goal

A learner can say what a small program prints, and why. This is what interviews ask, and what helps with real bugs.

We only make a lesson when something invisible moves: a queue, a memory box, an arrow. For lists of
facts, such as all string methods, [MDN](https://developer.mozilla.org) is better, so we leave them out.

## One lesson

1. **Code:** one program of 5 to 12 lines, and the question "What does it print?".
2. **Understand visually:** it runs line by line. Prediction mode asks at the surprising steps.
3. **Try it yourself:** the learner changes one thing with a button, such as "wait 0 ms / 1 second", and it runs again.
   Each choice is a whole program that we tested. Free typing would need the paused editor.

Only JavaScript is shown, so there is no language switch.

## Four drawings

| Drawing | Shows |
|---|---|
| **Engine** | Call stack, timer, promise queue, task queue and the console. Blocks fly between them |
| **Memory** | Names on the left, objects, arrays and functions on the right, and arrows between them |
| **Time line** | What happened when: events, timers, and which of them were stopped |
| **Page** | Elements inside each other, and a click that moves through them |

## The lessons

The list is in [`lib/catalog/javascript.ts`](../lib/catalog/javascript.ts), by level and topic. Each lesson has one
main program and 3 or 4 more to choose from.

Later, if people ask: the event loop and the screen, modules, Proxy, WeakMap, cancelling a request, web workers.

## How we keep it correct

- Each program runs in Node, and has to print what the animation shows.
- The order of timers, promises and async functions is compared with Node for 300 generated programs.
- Node has no page. The programs about clicks were run in Chrome on 2027-01-01, and the tests hold those results.

## Decided

- "Try it yourself" uses buttons that change the program. Free typing waits for the editor.
- All lessons are made before we ask for feedback, because three were too few to judge the subject.
