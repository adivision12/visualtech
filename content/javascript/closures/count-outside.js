let count = 0;
function makeCounter() {
  return () => ++count;
}

const a = makeCounter();
const b = makeCounter();
console.log(a());
console.log(a());
console.log(b());
