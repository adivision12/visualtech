const user = {
  name: "Asha",
  add(a, b) { return this.name + " " + (a + b); },
};
const other = { name: "Ravi" };

console.log(user.add.apply(other, [1, 2]));
