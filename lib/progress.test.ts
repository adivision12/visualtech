import assert from "node:assert/strict";
import { test } from "node:test";
import { dayNumber, GAPS, parseFinished, planRevision, writeFinished } from "./progress.ts";

test("reads what it has written", () => {
  const saved = new Map([["stack", { times: 2, last: 20000 }], ["queue", { times: 0, last: 20005 }]]);
  assert.deepEqual(parseFinished(writeFinished(saved)), saved);
  assert.equal(parseFinished(null).size, 0);
});

test("keeps the lessons that the first version saved, and they are due", () => {
  const old = parseFinished('["stack","queue","stack",1]');
  assert.deepEqual([...old.keys()], ["stack", "queue"]);
  assert.equal(planRevision(old, 20000).today.length, 2);
});

test("ignores anything else", () => {
  for (const text of ["", "{", "null", "7", '{"stack":true}', '{"stack":[1]}', '{"stack":[-1,5]}', '{"stack":["1",5]}']) {
    assert.equal(parseFinished(text).size, 0, text);
  }
});

test("a lesson comes back after 1, 3, 7 and 21 days, and then not any more", () => {
  GAPS.forEach((gap, times) => {
    const one = new Map([["stack", { times, last: 100 }]]);
    assert.equal(planRevision(one, 100 + gap - 1).today.length, 0);
    assert.equal(planRevision(one, 100 + gap).today.length, 1);
  });
  assert.deepEqual(planRevision(new Map([["stack", { times: GAPS.length, last: 1 }]]), 9999), { today: [], later: [] });
});

test("the lesson that waits longest comes first", () => {
  const all = new Map([["a", { times: 1, last: 10 }], ["b", { times: 0, last: 10 }], ["c", { times: 3, last: 10 }]]);
  const { today, later } = planRevision(all, 15);
  assert.deepEqual(today.map(({ slug }) => slug), ["b", "a"]);
  assert.deepEqual(later.map(({ slug }) => slug), ["c"]);
});

test("the day changes at midnight where the learner is", () => {
  assert.equal(dayNumber(new Date(2027, 0, 2, 0, 1)) - dayNumber(new Date(2027, 0, 1, 23, 59)), 1);
  assert.equal(dayNumber(new Date(2027, 0, 1, 23, 59)), dayNumber(new Date(2027, 0, 1, 0, 1)));
});
