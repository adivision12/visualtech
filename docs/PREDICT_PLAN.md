# Predict, then see

**Status:** plan, written 2027-01-01. Not built, waits for approval.

## What the learner sees

1. The lesson plays. Before an important step it pauses and asks: "4 and 2: what happens next?"
2. Two to four large buttons: **Swap** or **Keep**.
3. After the answer, the animation shows what really happens. The comment that explains it is the one we have today.
4. A wrong answer is not punished: "Not quite. Watch why", and the step plays.
5. At the end: "You predicted 3 of 4". Nothing is sent or compared with others.

**Skip** goes on without an answer. A **Questions on / off** switch is kept in the browser, like the speed.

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

## Decision needed

Should questions be on from the start? **Recommended: yes**, with a clear Skip. Learners rarely find a switch
that is off.
