# Predict, then see

**Status:** built on 2027-01-01, in 117 of 126 lessons.
Not built yet: interview questions, and links to a step.

**Without questions, on purpose:** reverse array, rotate array, palindrome, anagram, count bits, counting sort,
subsets, permutations and invert tree. Their steps are always the same or plain to see, so there is nothing to decide.

## What the learner sees

1. The lesson plays. Before an important step it pauses and asks: "4 and 2: what happens next?"
2. Two to four large buttons: **Swap** or **Keep**.
3. After the answer, the animation shows what really happens. The comment that explains it is the one we have today.
4. A wrong answer is not punished: "Not quite. The answer is: Keep", with the reason.
5. At the end: "You predicted 3 of 4 right". Skipped questions do not count. Nothing is sent or compared with others.

**Skip** takes the place of **Next**, so tapping Next quickly never gives a wrong answer by accident. The box
**Prediction mode** above the picture turns questions off, for people who only want to watch. The browser remembers it.

## Rules

- At most 4 questions in one run, so the lesson does not feel like an exam.
- Only ask what can be worked out from the picture. Never ask for names or facts.
- The lesson's own program gives the right answer, so a question also works with the learner's input.

## Trial: 3 lessons of different kinds

| Lesson | Question | Where the answer comes from |
|---|---|---|
| Bubble sort | Swap or keep? | The recorded step |
| Binary search | Look left, look right, or found? | The recorded step |
| Load balancer | Which server gets the next request? | Written in the lesson's file |

## Steps

1. Player: pause at a question, continue after the answer. With tests.
2. Question card, for phone, keyboard and screen reader.
3. Questions for the 3 lessons. A test checks every answer against the animation.
4. **You try it and decide:** keep, change or drop.
5. Only then: the other lessons, in groups.

After that, in the same milestone: 3 interview questions for each lesson, and "copy link to this step".

## Decided

Questions are on from the start, with a clear Skip. Learners rarely find a switch that is off.

## Adding questions to a lesson

- System design: `ask` in the lesson's file, see [its guide](../content/system-design/README.md).
- Most algorithms (`features/trace/lessons`): `ask(text, options, answer)` as the last argument of `step(...)`. Use
  the same condition that decides the step, so the answer cannot be wrong.
- Sorting: `askAbout` beside each algorithm, usually `askCompare`.

The player shows at most 4 in one run. The tests check every answer against the steps, for many inputs.
