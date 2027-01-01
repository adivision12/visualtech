class Counter {
  constructor(start) {
    this.count = start;
  }
  add() { return ++this.count; }
}

const a = Counter(0);
console.log(a.add());
