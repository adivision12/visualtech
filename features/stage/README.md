# The stage

Turns plain data into a moving picture. A lesson only says what is true on each step:

```ts
{ bubble: "5 + 4 = 9", rows: [{ cells: [3, 8, 11, 5, 4], done: [3, 4], pointers: { i: 4 } }] }
```

The stage works out the rest, in this order:

1. `track.ts` compares each step with the one before and decides which block is which. That is
   how a block slides, hops, or flies in from the value it was copied from.
2. `layout.ts` turns a step and a width into exact places for blocks, arrows and names.
3. `scene-view.tsx` draws it. CSS in `app/globals.css` does the movement.

`stage.tsx` measures the page and puts these together. `decision-tree.ts` builds the tree of
choices for backtracking lessons.

A row can look like `blocks`, `bars`, `stack`, `nodes`, `chips`, `pegs` or `graph` (see `scene.ts`).
A row or table of answers that fills up sets `from`: the blocks the new value was worked out from
turn blue, with an arrow from each. `answerRow` and `answerTable` in `features/trace` build these.
Trees are graphs too: `treeRow` and `graphRow` in `features/trace` work out where the nodes stand.
The bubble points at the `active` blocks, or else the `done` ones, or else the pointers.

`stage.test.ts` checks every step of every lesson at three widths.
