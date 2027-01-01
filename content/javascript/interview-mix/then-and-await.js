async function load() {
  console.log("A");
  await null;
  console.log("B");
}

load();
Promise.resolve().then(() => console.log("C"));
console.log("D");
