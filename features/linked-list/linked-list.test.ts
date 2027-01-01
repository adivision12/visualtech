import assert from "node:assert/strict";
import { test } from "node:test";
import { loadLinkedListContent } from "./content.ts";
import { createLinkedListStory } from "./story.ts";
import {
  CAPACITY,
  deleteSteps as deleteAt,
  describePositionProblem,
  insertSteps as insertAt,
  readList,
  readMethods,
  type ListNode,
  type ListStep,
} from "./linked-list.ts";

const methods = readMethods(loadLinkedListContent().code);
const insertSteps = (list: ListNode[], index: number, value: number) => insertAt(list, index, value, methods);
const deleteSteps = (list: ListNode[], index: number) => deleteAt(list, index, methods);

const makeList = (length: number) =>
  Array.from({ length }, (_, id) => ({ id, value: id * 10 }));
const valuesOf = (step: ListStep) => readList(step).map((node) => node.value);

test("inserting at every position matches an array insert", () => {
  for (let length = 0; length < CAPACITY; length++) {
    const list = makeList(length);
    const before = list.map((node) => node.value);
    for (let index = 0; index <= length; index++) {
      const after = before.toSpliced(index, 0, 99);
      const steps = insertSteps(list, index, 99);
      assert.deepEqual(valuesOf(steps.at(-1)!), after);
      // Reading the list always gives the old or the new one, never a broken one.
      for (const step of steps) {
        const now = valuesOf(step).join();
        assert.ok(now === before.join() || now === after.join());
      }
    }
  }
});

test("deleting at every position matches an array delete", () => {
  for (let length = 1; length <= CAPACITY; length++) {
    const list = makeList(length);
    const before = list.map((node) => node.value);
    for (let index = 0; index < length; index++) {
      const after = before.toSpliced(index, 1);
      const steps = deleteSteps(list, index);
      assert.deepEqual(valuesOf(steps.at(-1)!), after);
      for (const step of steps) {
        const now = valuesOf(step).join();
        assert.ok(now === before.join() || now === after.join());
      }
    }
  }
});

test("walking visits every node before the position and no more", () => {
  const visited = (steps: ListStep[]) =>
    new Set(steps.map((step) => step.current).filter((id) => id !== null)).size;
  assert.equal(visited(insertSteps(makeList(4), 0, 1)), 0);
  assert.equal(visited(insertSteps(makeList(4), 3, 1)), 3);
  assert.equal(visited(deleteSteps(makeList(4), 2)), 2);
});

test("a new node never reuses an id that is in the list", () => {
  const list = [{ id: 7, value: 1 }, { id: 2, value: 1 }];
  const ids = readList(insertSteps(list, 1, 1).at(-1)!).map((node) => node.id);
  assert.equal(new Set(ids).size, 3);
});

test("explains positions that cannot work", () => {
  assert.equal(describePositionProblem("insert", "3", 3), undefined);
  assert.match(describePositionProblem("delete", "3", 3) ?? "", /0 to 2 to delete/);
  assert.match(describePositionProblem("insert", "-1", 3) ?? "", /0 to 3/);
  assert.match(describePositionProblem("insert", "1.5", 3) ?? "", /whole number/);
  assert.match(describePositionProblem("insert", " ", 3) ?? "", /Enter a position/);
  assert.match(describePositionProblem("delete", "0", 0) ?? "", /empty/);
  assert.match(describePositionProblem("insert", "0", CAPACITY) ?? "", /Delete one first/);
});

test("each question is answered by the arrow its step sets", () => {
  const asked = createLinkedListStory(loadLinkedListContent()).steps.filter(({ ask }) => ask);
  assert.equal(asked.length, 2);
  for (const { ask, result } of asked) {
    const numbers = ask!.answer.match(/\d+/g)!;
    assert.ok(numbers.every((number) => result.includes(number)), `${ask!.answer}: ${result}`);
    assert.equal(ask!.options.length, 2);
  }
});
