import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

console.log("1 Asha asks");
const first = readFileSync("menu.txt", "utf8");
console.log("1 menu:", first);
console.log("1 Ben: hello");

console.log("2 Asha asks");
const reading = readFile("menu.txt", "utf8");
console.log("2 Ben: hello");
console.log(reading);

const second = await reading;
console.log("2 menu:", second);
