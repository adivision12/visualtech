interface User {
  name: string;
  age: number;
}

function nextAge(user: User): number {
  return user.age + 1;
}

const asha: User = { name: "Asha", age: 20 };
console.log(nextAge(asha));

const answer = '{ "name": "Ben", "age": "30" }';
const ben: User = JSON.parse(answer);
console.log(nextAge(ben));
console.log(typeof ben.age);
