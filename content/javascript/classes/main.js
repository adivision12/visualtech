class Counter {
  constructor(start) {
    this.count = start;
  }
  add() { return ++this.count; }
}

const a = new Counter(0);
const b = new Counter(10);
console.log(a.add());
console.log(b.add());
console.log(a.add === b.add);
