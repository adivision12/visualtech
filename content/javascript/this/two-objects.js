const user = {
  name: "Asha",
  hi() { return this?.name; },
};
const other = { name: "Ravi", hi: user.hi };

console.log(other.hi());
console.log(user.hi());
