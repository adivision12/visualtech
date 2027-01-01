const user = { name: "Asha", age: 24 };
const { name, age } = user;
const older = { ...user, age: 25 };

console.log(name);
console.log(user.age);
console.log(older.age);
