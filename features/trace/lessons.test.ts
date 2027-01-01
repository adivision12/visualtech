import assert from "node:assert/strict";
import { test } from "node:test";
import { createTraceStory, exampleOf, trace, type Input } from "./lesson.ts";
import { allTraceLessons } from "./find-lesson.ts";
import { handPickedInputs, randomInputs } from "./random-input.ts";

const traceLessons = allTraceLessons();

// Runs the exact code a learner reads on the page.
function runShownCode(slug: string, input: Input) {
  const { code, harness } = traceLessons[slug];
  const source = code.join("\n");
  const name = /^(?:function|class) (\w+)/.exec(source)![1];
  const fn = new Function(`${source}\nreturn ${harness?.call ?? name};`)();
  const copy = structuredClone(input);
  const output = fn(...(harness?.args?.(copy) ?? Object.values(copy)));
  return harness?.result ? harness.result(output) : output;
}

for (const [slug, lesson] of Object.entries(traceLessons)) {
  test(`${slug}: the animation gives the same answer as the code on screen`, () => {
    const example = exampleOf(lesson);
    assert.equal(lesson.check?.(example), undefined, "the example must be allowed");

    const inputs = [example, ...handPickedInputs(slug, lesson), ...randomInputs(lesson, 59)];
    for (const input of inputs) {
      const { steps, answer } = trace(lesson, input);
      assert.deepEqual(answer, runShownCode(slug, input), JSON.stringify(input));
      assert.ok(steps.length > 0);
      for (const { rows, result, reason } of steps) {
        assert.ok(result && reason);
        assert.doesNotMatch(result + reason, /undefined|NaN|Infinity/, JSON.stringify(input));
        for (const { cells, active = [], done = [], pointers = {} } of rows) {
          for (const at of [...active, ...done, ...Object.values(pointers)]) {
            assert.ok(at >= 0 && at <= cells.length, `${result}: ${at} ${JSON.stringify(input)}`);
          }
        }
      }
    }
  });

  test(`${slug}: the explanation is short enough to watch`, () => {
    const { steps, chapters } = createTraceStory(lesson);
    assert.ok(steps.length <= 40, `${steps.length} steps`);
    assert.equal(chapters.length, 3);
  });
}
