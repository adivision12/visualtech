Sorting lessons. To add one:

1. Add its texts and examples to `content/dsa` and its code to `content/code`. Each folder has a README.
2. Create a file in `algorithms/` that returns a list of steps, and add it to `algorithms.ts`.
3. List it in `lib/catalog/dsa.ts`. The page appears by itself.

The tests cover it automatically. `story.ts` joins the texts and the steps, `watch-sorting.tsx` plays them, and `try-sorting.tsx` takes the learner's own array.
