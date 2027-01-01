# The texts and examples of the DSA lessons

One file per lesson, named after the last part of its address: `two-sum.json` is
`/dsa/important/two-sum`. Its code is in `content/code`, and the program that draws it is in `features`.

| Name | What it is |
|---|---|
| `outputNote` | Optional. Says under the code why the answer looks like this, for any input. Without it, the last step is used |
| `description` | Optional. Replaces the summary of the catalog under the title |
| `how` | The steps of "How it works" |
| `costs` | `[name, cost, meaning]`, such as `["Time", "O(n)", "Every number is looked at once."]` |
| `example` | What "Understand visually" runs with |
| `tryExample` | Optional. Another start for "Try it yourself", for the sorting lessons |
| `intro`, `ending` | The texts of "The idea" and "Remember": `[title, text]` |

Sorting and binary search can highlight something while a text is shown. Add it as a third value:
`{ "active": [0, 1] }`, `{ "sorted": [0] }` or `{ "range": [0, 1] }` for sorting, and `low`, `high` and
`mid` for binary search.

**If you change an example,** read the texts again. They often name its numbers.

The texts under each step, such as "9 is bigger, so it is the new max", are not here. They depend on the
numbers a learner enters, so the program in `features` writes them.

Run `npm test` afterwards. It finds misspelled names, wrong values and examples a lesson does not accept.
While `npm run dev` is running, save the file and refresh the page to see the change.
