const user = {
  name: "Asha",
  hi() { return this.name; },
};
const other = { name: "Ravi" };

console.log(user.hi.call(other));

other.hi = user.hi.bind(user);
console.log(other.hi());
