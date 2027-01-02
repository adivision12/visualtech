import assert from "node:assert/strict";
import { test } from "node:test";
import { distanceTo } from "./show-picture.ts";

test("scrolls until the end of the picture is above the buttons", () => {
  assert.equal(distanceTo({ top: 230, bottom: 630 }, 500), 130);
});

test("a picture that is higher than the screen starts at the top", () => {
  assert.equal(distanceTo({ top: 230, bottom: 900 }, 500), 230);
});

test("does not scroll when the picture is in view, or when the learner is further down", () => {
  assert.ok(distanceTo({ top: 100, bottom: 480 }, 500) <= 0);
  assert.ok(distanceTo({ top: -80, bottom: 560 }, 500) <= 0);
});
