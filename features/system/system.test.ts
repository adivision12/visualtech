import assert from "node:assert/strict";
import { test } from "node:test";
import { createSystemLayout, departures, displayHeights, TRAVEL } from "./layout.ts";
import { findSystemLesson, parseLesson, systemSlugs } from "./lessons.ts";
import { createSystemStory, finalLinks, isSameLink, textOf } from "./system.ts";

for (const slug of systemSlugs()) {
  const lesson = findSystemLesson(slug)!;
  const { steps } = createSystemStory(lesson);
  const names = Object.keys(lesson.parts);

  test(`${slug}: every step uses parts and links that are drawn`, () => {
    const linked = lesson.links.map((link) => link.toSorted().join());
    assert.ok(lesson.links.flat().every((name) => names.includes(name)));
    for (const { send = [], on = [], off = [], down = [], hot = [], big = [], notes = {}, state, cut, open = [], reason } of steps) {
      assert.ok(reason);
      for (const name of [...on, ...off, ...down, ...hot, ...big, ...Object.keys(notes), ...Object.keys(state)]) {
        assert.ok(names.includes(name), name);
      }
      for (const [from, to] of [...send, ...(cut ? [cut] : []), ...open]) {
        assert.ok(linked.includes([from, to].toSorted().join()), `${from} to ${to}`);
      }
      for (const [, to, , fate] of send) assert.ok(fate === "lost" || !down.includes(to), `${to} is down`);
    }
  });

  test(`${slug}: no step uses a part or link that is not drawn yet`, () => {
    for (const { result, hidden, unlinked, send = [], on = [], off = [], down = [], hot = [], big = [], notes = {}, cut, open = [] } of steps) {
      const used = [...send, ...(cut ? [cut] : []), ...open].map(([from, to]): [string, string] => [from, to]);
      for (const name of [...used.flat(), ...on, ...off, ...down, ...hot, ...big, ...Object.keys(notes)]) {
        assert.ok(!hidden.includes(name), `${result}: ${name} is hidden`);
      }
      for (const link of used) assert.ok(!unlinked.some((other) => isSameLink(link, other)), `${result}: ${link} is gone`);
    }
    assert.deepEqual(steps.at(-1)!.hidden, []);
  });

  test(`${slug}: questions fit a phone, and the step shows their answer`, () => {
    const asked = steps.flatMap(({ ask, send = [] }) => (ask ? [{ ask, send }] : []));
    assert.ok(asked.length <= 4);
    assert.ok(steps[0].ask === undefined, "nothing is on screen before the first step");
    for (const { ask, send } of asked) {
      assert.ok(ask.options.length <= 3 && new Set(ask.options).size === ask.options.length, ask.text);
      for (const option of ask.options) {
        assert.ok(option.length <= 12, option);
        // When the options are parts, only the right one may get a message.
        const part = names.find((name) => lesson.parts[name].label === option);
        if (part) assert.equal(send.some(([, to]) => to === part), option === ask.answer, `${ask.text} ${option}`);
      }
    }
  });

  test(`${slug}: texts are short enough for a phone`, () => {
    for (const { send = [], notes = {}, state } of steps) {
      for (const note of Object.values(notes)) assert.ok(note.length <= 16, note);
      for (const [, , text = ""] of send) assert.ok(text.length <= 12, text);
      for (const value of Object.values(state)) {
        if ("rows" in value) for (const entry of value.rows) assert.ok(textOf(entry).length <= 10, textOf(entry));
      }
    }
  });

  test(`${slug}: a part keeps the same kind of display`, () => {
    for (const name of names) {
      const kinds = steps.flatMap(({ state }) => (state[name] ? Object.keys(state[name]) : []));
      assert.ok(new Set(kinds).size <= 1, `${name}: ${kinds}`);
    }
  });

  test(`${slug}: parts do not cover each other`, () => {
    for (const width of [280, 420, 830]) {
      const layout = createSystemLayout(lesson, displayHeights(steps), width);
      const boxes = names.map(layout.box);
      boxes.forEach((a, i) => {
        assert.ok(a.left >= 0 && a.left + a.width <= width && a.top >= 0 && a.top + a.height <= layout.height);
        for (const b of boxes.slice(i + 1)) {
          const isApart = a.left + a.width <= b.left || b.left + b.width <= a.left || a.top + a.height + 30 <= b.top || b.top + b.height + 30 <= a.top;
          assert.ok(isApart, `overlap at ${width}`);
        }
      });
      for (const [from, to] of lesson.links) assert.doesNotMatch(layout.line(from, to) + layout.journey(to, from), /NaN|undefined/);
    }
  });
}

test("a part stays hidden until it is added, and a removed link does not come back", () => {
  const lesson = {
    parts: { a: { label: "A", at: [0, 0] as [number, number] }, b: { label: "B", at: [1, 0] as [number, number] } },
    links: [["a", "b"]] as [string, string][], ideas: [], tradeoffs: [],
    intro: [["", "x"]] as [string, string][],
    running: [["", "x", { add: ["b"], unlink: [["b", "a"]] as [string, string][] }] as [string, string, object]],
    ending: [["", "x"]] as [string, string][],
  };
  const { steps } = createSystemStory(lesson);
  assert.deepEqual(steps.map(({ hidden }) => hidden), [["b"], [], []]);
  assert.deepEqual(steps.map(({ unlinked }) => unlinked.length), [0, 1, 1]);
  assert.deepEqual(finalLinks(lesson), []);
});

test("the short codes in the URL shortener are the real ones", () => {
  const letters = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const encode = (n: number): string => (n < 62 ? letters[n] : encode(Math.floor(n / 62)) + letters[n % 62]);
  const notes = findSystemLesson("url-shortener")!.running.flatMap(([, , change]) => Object.values(change?.notes ?? {}));
  const pairs = notes.filter((note) => note.includes("→")).map((note) => note.split(" → "));
  assert.equal(pairs.length, 5);
  for (const [number, code] of pairs) assert.equal(encode(Number(number)), code);
});

test("a reply waits for its question, and other messages leave at once", () => {
  assert.deepEqual(departures([["a", "b"], ["b", "a"], ["c", "d"]]), [0, TRAVEL, 0]);
  assert.deepEqual(departures([["a", "b"], ["a", "b"]]), [0, 170]);
  // Two messages from one part leave together.
  assert.deepEqual(departures([["a", "b"], ["b", "c"], ["b", "d"]]), [0, TRAVEL, TRAVEL]);
});

test("what a part holds stays until a step changes it", () => {
  const { steps } = createSystemStory({
    parts: {}, links: [], ideas: [], tradeoffs: [], start: { a: { tokens: 3 } },
    intro: [["", "x"]], running: [["", "x", { state: { a: { tokens: 1 } } }]], ending: [["", "x"]],
  });
  assert.deepEqual(steps.map(({ state }) => state.a), [{ tokens: 3 }, { tokens: 1 }, { tokens: 1 }]);
});

test("a mistake in a lesson file is found, and the message says where", () => {
  const good = {
    parts: { a: { label: "A", at: [0, 0] } }, links: [], ideas: ["x"], tradeoffs: [["x", "y"]],
    intro: [["x", "y"]], running: [["x", "y", { on: ["a"] }]], ending: [["x", "y"]],
  };
  const read = (lesson: object) => () => parseLesson(JSON.stringify(lesson), "demo.json");
  const step = (change: object) => read({ ...good, running: [["x", "y", change]] });
  assert.doesNotThrow(read(good));
  assert.throws(() => parseLesson("{,}", "demo.json"), /demo\.json is not valid JSON/);
  assert.throws(read({ ...good, ideas: undefined }), /demo\.json\.ideas is missing/);
  assert.throws(read({ ...good, running: [] }), /demo\.json\.running needs at least 1/);
  assert.throws(read({ ...good, parts: { a: { label: "A", at: [0] } } }), /parts\.a\.at has 1 values/);
  assert.throws(step({ notse: { a: "Hi" } }), /running\[0\]\[2\]\.notse is not a known name/);
  assert.throws(step({ send: [["a", "b", "Hi", "gone"]] }), /send\[0\]\[3\] must be one of: bad, lost/);
  assert.throws(step({ state: { a: { switch: "ajar" } } }), /state\.a\.switch must be one of/);
  assert.throws(step({ state: { a: { load: "high" } } }), /state\.a\.load must be a number/);
  assert.throws(step({ state: { a: { load: 1, count: 2 } } }), /state\.a must show exactly one thing/);
  assert.throws(step({ state: { a: { queue: { from: 2 } } } }), /state\.a\.queue must be a list/);
});

test("a long queue can be written as a range", () => {
  const lesson = parseLesson(JSON.stringify({
    parts: { a: { label: "A", at: [0, 0] } }, links: [], ideas: ["x"], tradeoffs: [["x", "y"]],
    intro: [["x", "y"]], running: [["x", "y", { state: { a: { queue: { from: 9, to: 12 } } } }]], ending: [["x", "y"]],
  }), "demo.json");
  assert.deepEqual(lesson.running[0][2]?.state?.a, { queue: ["9", "10", "11", "12"] });
});
