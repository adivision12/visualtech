const users = [
  { name: "Asha", age: 24 },
  { name: "Ravi", age: 17 },
];
const adults = users.filter((user) => user.age > 17);
const names = adults.map((user) => user.name);

console.log(names.join(" "));
