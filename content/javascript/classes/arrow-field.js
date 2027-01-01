class Counter {
  count = 0;
  add = () => ++this.count;
}

const { add } = new Counter();
console.log(add());
