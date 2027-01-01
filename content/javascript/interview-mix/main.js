async function load() {
  console.log("C");
  await null;
  console.log("D");
}

console.log("A");
setTimeout(() => console.log("B"), 0);
load();
console.log("E");
