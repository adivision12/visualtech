const user = {
  name: "Asha",
  hi() { return this?.name; },
};
const hi = user.hi;

console.log(user.hi());
console.log(hi());
