function* one() {
  yield 1;
}

const it = one();
console.log(it.next().done);
console.log(it.next().done);
