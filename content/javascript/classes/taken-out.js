class Counter {
  constructor(start) {
    this.count = start;
  }
  add() { return ++this.count; }
}

const { add } = new Counter(0);
console.log(add());
