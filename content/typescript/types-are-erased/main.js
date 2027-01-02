function nextAge(user) {
  return user.age + 1;
}

const asha = { name: "Asha", age: 20 };
console.log(nextAge(asha));

const answer = '{ "name": "Ben", "age": "30" }';
const ben = JSON.parse(answer);
console.log(nextAge(ben));
console.log(typeof ben.age);
