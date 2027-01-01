const user = {
  name: "Asha",
  hi() { return this?.name; },
};
const other = { name: "Ravi" };
const hi = user.hi;

console.log(hi.call(other));
console.log(hi());
