function Counter(start) {
  this.count = start;
}
Counter.prototype.add = function () {
  return ++this.count;
};

const a = new Counter(0);
const b = new Counter(10);
console.log(a.add());
console.log(b.add());
