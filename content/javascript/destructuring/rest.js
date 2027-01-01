const user = { name: "Asha", age: 24 };
const { age, ...rest } = user;

console.log(rest.name);
console.log(rest.age);
