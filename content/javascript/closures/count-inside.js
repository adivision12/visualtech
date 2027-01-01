function makeCounter() {
  return () => {
    let count = 0;
    return ++count;
  };
}

const a = makeCounter();
console.log(a());
console.log(a());
