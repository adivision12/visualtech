# Your code

Records a learner's own solution and draws it on the stage. The plan is in `docs/your-code-phase-1.md`.

1. `instrument.ts` rewrites the code, so that it reports each step. It also finds which variables
   point into an array, such as `i` in `values[i]`.
2. `recorder.ts` runs it and writes down the line, the variables and the blocks it used.
   It stops endless code.
3. `draw.ts` turns that into the steps the stage draws. Arrays become rows, positions become arrows
   and other variables become boxes.

`samples.ts` holds 15 solutions, right and wrong, for the tests and for `/your-code-preview`.

**Not safe yet:** the code runs in the page itself. Step 3 of the plan moves it into a closed-off
frame. Until then it may only run while developing.
