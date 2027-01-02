import fs from "node:fs";
import { pipeline } from "node:stream/promises";

const text = "hello\n".repeat(40_000);
await fs.promises.writeFile("big.log", text);

const whole = await fs.promises.readFile("big.log");
console.log("readFile:", whole.length);

const reader = fs.createReadStream("big.log");
for await (const piece of reader) {
  console.log("piece:", piece.length);
}

const copy = (from, to) =>
  pipeline(
    fs.createReadStream(from),
    fs.createWriteStream(to),
  );
await copy("big.log", "copy.log");
console.log("copied");

try {
  await copy("missing.log", "new.log");
} catch (error) {
  console.log(error.code);
}
