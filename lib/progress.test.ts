import assert from "node:assert/strict";
import { test } from "node:test";
import { parseFinished } from "./progress.ts";

test("reads the saved list", () => {
  assert.deepEqual([...parseFinished('["stack","queue","stack"]')], ["stack", "queue"]);
  assert.equal(parseFinished(null).size, 0);
});

test("ignores anything that is not a list of slugs", () => {
  for (const text of ["", "{", "null", "7", '{"stack":true}']) {
    assert.equal(parseFinished(text).size, 0, text);
  }
  assert.deepEqual([...parseFinished('["stack",1,null]')], ["stack"]);
});
