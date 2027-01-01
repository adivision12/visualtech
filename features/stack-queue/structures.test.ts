import assert from "node:assert/strict";
import { test } from "node:test";
import { loadStructureContent } from "./content.ts";
import { askWhichOne, createStructureStory } from "./story.ts";
import {
  applyAction as apply,
  CAPACITY,
  createState as create,
  type Action,
  type State,
  type StructureName,
} from "./structures.ts";

const codeOf = (name: StructureName) => loadStructureContent(name).code;
const createState = (name: StructureName) => create(name, codeOf(name));
const applyAction = (name: StructureName, state: State, action: Action) => apply(name, state, action, codeOf(name));

function run(name: StructureName, actions: Action[]) {
  return actions.reduce((state, action) => applyAction(name, state, action), createState(name));
}
const valuesOf = (state: { items: { value: number }[] }) =>
  state.items.map((item) => item.value);
const remove: Action = { type: "remove" };
const add = (value: number): Action => ({ type: "add", value });

test("a stack returns the last number added", () => {
  const state = run("stack", [add(9), remove, remove]);
  assert.equal(state.touched?.value, 5);
  assert.deepEqual(valuesOf(state), [3, 8]);
});

test("a queue returns the first number added", () => {
  const state = run("queue", [add(9), remove, remove]);
  assert.equal(state.touched?.value, 8);
  assert.deepEqual(valuesOf(state), [5, 9]);
});

for (const name of ["stack", "queue"] as const) {
  test(`${name}: peek returns the next number to leave and removes nothing`, () => {
    const peeked = run(name, [{ type: "peek" }]);
    assert.deepEqual(valuesOf(peeked), [3, 8, 5]);
    assert.equal(peeked.touched?.id, applyAction(name, peeked, remove).touched?.id);
  });

  test(`${name}: removing or peeking when empty says so`, () => {
    const empty = run(name, [remove, remove, remove]);
    assert.match(empty.reason, /now empty/);
    for (const type of ["remove", "peek"] as const) {
      const state = applyAction(name, empty, { type });
      assert.equal(state.result, "Nothing to return");
      assert.equal(state.touched, null);
    }
    assert.deepEqual(valuesOf(applyAction(name, empty, add(1))), [1]);
  });

  test(`${name}: refuses a number when the page is full`, () => {
    const full = run(name, Array.from({ length: CAPACITY + 1 }, (_, i) => add(i)));
    assert.equal(full.items.length, CAPACITY);
    assert.equal(full.result, "No room left");
  });

  test(`${name}: ids stay unique and the old state is not changed`, () => {
    const before = createState(name);
    const copy = structuredClone(before);
    const after = [remove, add(5), add(5), remove, add(5)].reduce<typeof before>(
      (state, action) => applyAction(name, state, action),
      before,
    );
    assert.deepEqual(before, copy);
    assert.equal(new Set(after.items.map((item) => item.id)).size, after.items.length);
  });
}

test("the questions name the number that really leaves", () => {
  for (const name of ["stack", "queue"] as const) {
    const { steps } = createStructureStory(name, loadStructureContent(name));
    const questions = Object.entries(askWhichOne(steps));
    assert.ok(questions.length >= 2);
    for (const [step, { text, answer, options }] of questions) {
      const before = valuesOf(steps[Number(step) - 1]);
      assert.equal(answer, String(name === "stack" ? before.at(-1) : before[0]), text);
      assert.ok(options.includes(answer));
    }
  }
});
