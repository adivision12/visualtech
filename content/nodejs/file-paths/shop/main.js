import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const safe = join(import.meta.dirname, "menu.txt");

function look() {
  console.log(existsSync("menu.txt"));
  console.log(existsSync("shop/menu.txt"));
  console.log(existsSync(safe));
}

try {
  readFileSync("menu.txt", "utf8");
} catch (error) {
  console.log(error.code);
}

look();
process.chdir("shop"); // like "cd shop"
look();

console.log("menu:", readFileSync(safe, "utf8"));
