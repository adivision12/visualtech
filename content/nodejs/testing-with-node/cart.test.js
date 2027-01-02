import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { pay, total } from "./cart.js";

const tea = { price: 3, count: 1 };
const milk = { price: 4, count: 1 };

test("adds prices", () => {
  assert.equal(total([tea, milk]), 7);
});

test("two pieces", () => {
  assert.equal(total([{ price: 3, count: 2 }]), 6);
});

test("one email", () => {
  const sendEmail = mock.fn();
  pay([tea], sendEmail);
  assert.equal(sendEmail.mock.callCount(), 1);
  const [call] = sendEmail.mock.calls;
  assert.equal(call.arguments[1], "You paid 3");
});
