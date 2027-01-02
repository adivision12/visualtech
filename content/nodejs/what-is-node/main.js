import { readFile } from "node:fs";

console.log("window:", typeof window);
console.log("process:", typeof process);

setTimeout(() => {
  console.log("timer is over");
}, 1000);

readFile("menu.txt", "utf8", (error, text) => {
  if (error) throw error;
  console.log("menu:", text);
});

console.log("last line");
