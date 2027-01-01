# Writing a system design lesson

One file per lesson, named after the last part of its address: `caching.json` is
`/system-design/basics/caching`. To add one, copy a short lesson such as `caching.json`, and list it
in `lib/catalog/system-design.ts` with a title and a summary.

| Name | What it is |
|---|---|
| `parts` | The boxes. `at` is `[column, row]`, counted from 0 |
| `links` | The lines between parts |
| `ring` | Optional. `true` when the links form a circle |
| `ideas`, `tradeoffs` | The texts on the Overview page |
| `start` | Optional. What the parts show at the beginning |
| `intro`, `running`, `ending` | The steps of "The idea", "Watch it run" and "Remember" |

A step is `[title, text, changes]`. The changes are optional:

```json
[
  "A worker takes it",
  "It works in the background.",
  {
    "send": [["queue", "one", "1"]],
    "state": { "queue": { "queue": [] }, "one": { "rows": ["Video 1"] } }
  }
]
```

| Change | Meaning |
|---|---|
| `send` | Messages: `[from, to, text]`. One that starts where the last one ended waits for it, like a reply. Add `"bad"` for an error, or `"lost"` for one that never arrives |
| `state` | What a part shows, until a later step changes it: `load`, `queue`, `rows`, `table`, `tokens`, `count` or `switch`. A part always shows the same kind |
| `notes` | Short text under a part, for this step only |
| `on` | Highlighted parts |
| `down`, `hot`, `off`, `big` | Broken, overloaded, not in use, a stronger machine |
| `add`, `unlink` | A part that is not drawn before this step, and a link that is gone from here on. Case studies use these to let a design grow |
| `ask` | A question before this step, which then shows the answer: `{ "text", "options", "answer" }`. Two or three options of up to 12 characters, and only what can be worked out from the picture |
| `cut`, `open` | One broken link, and a list of links that stay open |

- `load` goes from 0 to 1. Above 1 means too much.
- A long queue can be a range: `"queue": { "from": 2, "to": 51 }`.
- An old value in `rows` is `{ "old": "Price 5" }`.

Texts have to fit on a phone: notes up to 16 characters, messages up to 12, rows up to 10.

Run `npm test` afterwards. It finds misspelled names, unknown parts and texts that are too long.
While `npm run dev` is running, save the file and refresh the page to see the change.
