import assert from "node:assert/strict";
import { test } from "node:test";
import { collectQuestions } from "../../lib/questions.ts";
import { allTraceLessons } from "./find-lesson.ts";
import { createTraceStory, exampleOf, trace } from "./lesson.ts";
import { handPickedInputs, randomInputs } from "./random-input.ts";

// Nothing to decide in these: the steps are always the same, or plain to see.
const withoutQuestions = ["anagram", "count-bits", "invert-tree", "palindrome", "permutations", "reverse-array", "rotate-array", "subsets"];

for (const [slug, lesson] of Object.entries(allTraceLessons())) {
  const { steps: shown } = createTraceStory(lesson);

  if (withoutQuestions.includes(slug)) {
    test(`${slug}: asks nothing`, () => assert.deepEqual(collectQuestions(shown), {}));
    continue;
  }

  test(`${slug}: the questions are clear, and the steps show their answers`, () => {
    assert.ok(Object.keys(collectQuestions(shown)).length > 0, "the lesson itself must ask something");

    const answers = new Set<string>();
    for (const input of [exampleOf(lesson), ...handPickedInputs(slug, lesson), ...randomInputs(lesson, 59)]) {
      const { steps } = trace(lesson, input);
      const picked = collectQuestions(steps);
      assert.ok(Object.keys(picked).length <= 4);
      assert.ok(!(0 in picked), "there is no step before the first one to show");

      for (const { ask, result, reason } of steps) {
        if (!ask) continue;
        const { text, options, answer } = ask;
        const place = `${text} ${JSON.stringify(input)}`;
        answers.add(answer);
        assert.ok(options.includes(answer), `${answer} is not an option: ${place}`);
        assert.ok(options.length >= 2 && options.length <= 4 && new Set(options).size === options.length, place);
        assert.ok(options.every((option) => option.length <= 13), `${options}: ${place}`);
        assert.ok(text.length <= 110, place);
        assert.doesNotMatch(text + options, /undefined|NaN|Infinity/, place);
        // A number has to be in the step, so the learner sees where it comes from. Texts say
        // 0 and 1 in words, such as "no water here".
        if (/^-?\d+$/.test(answer) && !["0", "1"].includes(answer) && slug !== "hash-table") {
          assert.ok((result + " " + reason).match(/-?\d+/g)?.includes(answer), `${answer} is not in "${result} ${reason}": ${place}`);
        }
      }
    }
    assert.ok(answers.size > 1, "one answer that is always right needs no thinking");
  });
}
