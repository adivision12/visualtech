import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { promisify } from "node:util";
import { createEngineLayout, createMemoryLayout, createPageLayout, createTimeLayout, type Box } from "./layout.ts";
import { jsSlugs, loadJsLesson, outputOf, readVersion } from "./lessons.ts";
import { run } from "./run.ts";
import type { JsStep, PageBox } from "./step.ts";

const runFile = promisify(execFile);
const questionsOf = (steps: JsStep[]) => steps.flatMap(({ ask }, i) => (ask ? [{ index: i, ...ask }] : []));

// What the program prints in Node, with an error that nobody caught at the end.
async function realOutput(file: string) {
  const { stdout, stderr } = await runFile(process.execPath, [file]).catch((error: { stdout: string; stderr: string }) => error);
  const [, name, message] = /^(\w*Error): (.*)$/m.exec(stderr) ?? [];
  return [...stdout.trim().split("\n"), ...(name ? [name === "Error" ? `Error: ${message}` : name] : [])].filter(Boolean).join(" ");
}
const filesOf = (slug: string) => readdirSync(`content/javascript/${slug}`).filter((file) => file.endsWith(".js"));

// Node has no page, so these were run in a real browser. `npm test` says when one is missing.
const inBrowser: Record<string, string> = {
  "event-bubbling/main.js": "button card page",
  "event-bubbling/click-card.js": "card page",
  "event-bubbling/stop.js": "button card",
  "event-bubbling/capture.js": "page button card",
  "event-delegation/main.js": "Milk Bread",
  "event-delegation/each-item.js": "Milk",
  "event-delegation/only-items.js": "Milk",
  "event-delegation/two-targets.js": "milk list",
};

for (const slug of jsSlugs()) {
  const lesson = loadJsLesson(slug);

  test(`${slug}: every program prints what the animation shows`, async () => {
    assert.equal(filesOf(slug).length, lesson.versions.length, "a program is not used");
    await Promise.all(
      filesOf(slug).map(async (file) => {
        const { steps } = run(readVersion(slug, file), lesson.drawing, lesson);
        const real = lesson.page ? inBrowser[`${slug}/${file}`] : await realOutput(`content/javascript/${slug}/${file}`);
        assert.equal(outputOf(steps), real, file);
      }),
    );
  });

  test(`${slug}: the story and its questions work`, () => {
    const { steps, chapters } = lesson.story;
    assert.ok(steps.length <= 26, "too long to watch in one go");
    for (const { result, reason, line } of steps) {
      assert.ok(result.length <= 50 && reason.length <= 120, `${result}: ${reason}`);
      assert.ok(line >= 0 && line <= lesson.code.length);
    }
    const questions = questionsOf(steps);
    assert.ok(questions.length >= 2 && questions.length <= 4);
    for (const { index, answer, options } of questions) {
      assert.ok(index > chapters[1].start, `nothing has run before this question: ${answer}`);
      assert.ok(options.every((option) => option.length <= (options.length > 2 ? 14 : 18)));
      // The step has to show the answer in its own words.
      const words = answer.toLowerCase().match(/\w+/g)!.filter((word) => !["it", "no", "the", "yes", "is"].includes(word));
      const { result, reason } = steps[index];
      assert.ok(words.some((word) => `${result} ${reason}`.toLowerCase().split(/\W+/).includes(word)), `${answer}: ${result} ${reason}`);
    }
  });

  test(`${slug}: the output under the code is what the program prints, each with a reason`, () => {
    for (const { steps, output: { lines } } of lesson.versions) {
      assert.deepEqual(lines.map(({ text }) => text), steps.at(-1)!.prints.map(({ text }) => text));
      for (const { note } of lines) assert.match(note, /([^.]|\.\.\.")[.!?]$/, note);
      // Lines are only ever added, so the first ones are always those that are there.
      for (const { prints } of steps) assert.deepEqual(prints.map(({ text }) => text), lines.slice(0, prints.length).map(({ text }) => text));
    }
  });

  test(`${slug}: nothing is in two places at once`, () => {
    for (const { engine, result } of lesson.versions.flatMap(({ steps }) => steps)) {
      if (!engine) continue;
      const ids = Object.values(engine).flatMap((items) => items.map(({ id }) => id));
      assert.equal(new Set(ids).size, ids.length, result);
    }
  });

  test(`${slug}: each program asks for its output before it starts`, () => {
    for (const { label, steps } of lesson.versions) {
      const [question, ...others] = questionsOf(steps);
      assert.equal(question.index, 1, label);
      assert.ok(question.options.includes(question.answer), label);
      assert.deepEqual(others, []);
      assert.deepEqual(steps[0].prints, []);
    }
  });

  test(`${slug}: nothing overlaps or leaves the picture`, () => {
    for (const width of [256, 311, 480, 720]) {
      for (const { steps, label } of [{ steps: lesson.story.steps, label: "story" }, ...lesson.versions]) {
        for (const places of placesOf(steps, width)) checkPlaces(places, width, `${label} at ${width} px`);
      }
    }
  });
}

function placesOf(steps: JsStep[], width: number): Box[][] {
  if (steps[0].engine) {
    const layout = createEngineLayout(steps, width);
    return steps.map((step) => Object.values(layout.placesAt(step)));
  }
  if (steps[0].time) {
    const { events, bars, console } = createTimeLayout(steps, width);
    return [[...Object.values(events), ...Object.values(bars).map(({ label }) => label), ...Object.values(console.places)]];
  }
  if (steps[0].page) {
    const { places, console } = createPageLayout(steps, width);
    // Elements are inside each other, so only those with the same parent are compared.
    const families = (box: PageBox): Box[][] => [box.children.map(({ id }) => places[id]), ...box.children.flatMap(families)];
    const page = steps.at(-1)!.page!;
    return [...families(page), [places[page.id], ...Object.values(console.places)]];
  }
  const { places, console } = createMemoryLayout(steps, width);
  return steps.map(({ boxes, prints }) => [...boxes!.map(({ id }) => places[id]), ...prints.map(({ id }) => console.places[id])]);
}

function checkPlaces(places: Box[], width: number, where: string) {
  places.forEach((a, i) => {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= width, where);
    for (const b of places.slice(i + 1)) {
      const isApart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
      assert.ok(isApart, `two things overlap: ${where}`);
    }
  });
}

// Writes programs of logs, timers, promises and async functions, the same ones each time.
function writePrograms(count: number) {
  let seed = 7;
  const random = (below: number) => (seed = (seed * 48271) % 2147483647) % below;
  return Array.from({ length: count }, () => {
    let next = 0;
    const delays = [80, 160, 240, 320, 400];
    const log = () => `console.log(${++next})`;
    const callback = (depth: number): string => (depth > 1 || random(3) ? `() => ${log()}` : `() => {\n${body(depth + 1)}\n}`);
    const statement = (depth: number) => {
      const kind = random(7);
      if (kind === 0) return `${log()};`;
      // Longer times differ from each other. Two that end together can run in either order.
      if (kind === 1) return `setTimeout(${callback(depth)}, ${depth || random(3) === 0 ? 0 : delays.splice(random(delays.length), 1)[0]});`;
      if (kind === 2) {
        const parts = Array.from({ length: 1 + random(3) }, () => `${log()}; await ${["null", "Promise.resolve(1)", `Promise.resolve().then(${callback(2)})`][random(3)]};`);
        return `(async () => { ${parts.join(" ")} ${log()}; })()${random(2) ? `.then(${callback(2)})` : ""};`;
      }
      if (kind === 3) return `Promise.resolve().then(() => { throw new Error("no"); }).then(${callback(2)}).catch(${callback(2)}).then(${callback(2)});`;
      if (kind === 4) return `Promise.resolve().then(() => Promise.resolve(1)).finally(${callback(2)}).then(${callback(2)});`;
      if (kind === 5) return `Promise.${["all", "race", "allSettled", "any"][random(4)]}([Promise.resolve(1), (async () => { await null; ${log()}; })()]).then(${callback(2)});`;
      return `Promise.resolve()${Array.from({ length: 1 + random(3) }, () => `.then(${callback(depth)})`).join("")};`;
    };
    const body = (depth: number): string => Array.from({ length: 2 + random(3) }, () => statement(depth)).join("\n");
    return `${body(0)}\n${log()};`;
  });
}

test("the event loop has the same order as the real one, for 300 programs", async () => {
  const printed = writePrograms(300).map((source) => {
    const lines: string[] = [];
    new Function("console", source)({ log: (value: number) => lines.push(String(value)) });
    return { source, lines };
  });
  await new Promise((resolve) => setTimeout(resolve, 600));
  for (const { source, lines } of printed) assert.equal(outputOf(run(source, "engine").steps), lines.join(" "), source);
});

test("code that the lessons cannot run stops the build", () => {
  assert.throws(() => run("label: console.log(1);", "memory"), /Line 1/);
  assert.throws(() => run("console.log(missing);", "memory"), /missing is not defined/);
});
