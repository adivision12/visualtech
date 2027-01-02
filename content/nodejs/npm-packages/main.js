import { readFileSync } from "node:fs";

const published = [
  "1.2.2", "1.2.3", "1.2.9", "1.5.0", "2.0.0",
];
const numbers = (v) => v.split(".").map(Number);

// The rule of npm, for versions from 1.0.0 on.
function fits(range, version) {
  const [a, b, c] = numbers(range.slice(1));
  const [major, minor, patch] = numbers(version);
  if (major !== a) return false;
  if (minor === b) return patch >= c;
  return range[0] === "^" && minor > b;
}
const good = (range) =>
  published.filter((v) => fits(range, v));

console.log("^ takes", good("^1.2.3").join(" "));
console.log("~ takes", good("~1.2.3").join(" "));

const read = (file) =>
  JSON.parse(readFileSync(file, "utf8"));
const { pricetag } = read("package.json").dependencies;
console.log("no lock:", good(pricetag).at(-1));

const lock = read("package-lock.json").packages;
const taken = lock["node_modules/pricetag"];
console.log("lock:", taken.version);
