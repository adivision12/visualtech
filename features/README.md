One folder per kind of lesson, plus the stage they share.

- `stage/`: draws and animates a list of scenes. See its README.
- `trace/`: most algorithms. Each lesson is a short program that records its steps.
- `system/`: draws system design lessons. The lessons are files in `content/system-design`.
- `javascript/`: runs the programs in `content/javascript`, records the steps and draws them.
- `your-code/`: records and draws a learner's own code. In progress. See its README.
- `searching/`, `sorting/`: the first lessons, drawn on the same stage.
- `stack-queue/`, `linked-list/`: hands-on lessons with drawings of their own.
- `home/`: the moving example on the home page.

Texts, examples and code are files in `content`. Each folder has a loader for them, `content.ts` or
`find-lesson.ts`, which only runs on the server. The pages pass the result to the browser.

`lesson-content.tsx` finds the right page for an address. `lesson-picture.tsx` draws the small
picture of a lesson for lists.
