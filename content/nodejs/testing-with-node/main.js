import { run } from "node:test";

// Like the command node --test, but without the times.
const events = run({ files: ["cart.test.js"] });

for await (const { type, data } of events) {
  if (type === "test:pass") console.log("pass:", data.name);
  if (type === "test:fail") {
    const { expected, actual } = data.details.error.cause;
    console.log("fail:", data.name);
    console.log(`expected ${expected}, actual ${actual}`);
  }
}
