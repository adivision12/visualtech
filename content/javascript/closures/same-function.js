function makeCounter() {
  let count = 0;
  return () => ++count;
}

const a = makeCounter();
const b = a;
console.log(a());
console.log(a());
console.log(b());
