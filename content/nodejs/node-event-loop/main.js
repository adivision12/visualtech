import { readFile } from "node:fs";

readFile("main.js", () => {
  console.log("file is ready");
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate"));
  Promise.resolve().then(() => console.log("promise"));
  process.nextTick(() => console.log("nextTick"));
  console.log("callback ends");
});

console.log("main ends");
