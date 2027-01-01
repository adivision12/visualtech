function* count() {
  yield 1;
  yield 2;
}

const it = count();
console.log(it.next().value);
console.log("X");
console.log(it.next().value);
