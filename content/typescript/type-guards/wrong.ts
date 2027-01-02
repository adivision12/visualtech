type User = { name: string };
function greet(user: User) {
  return `Hi ${user.name.toUpperCase()}`;
}

const bad = '{ "fullName": "Ben" }';

const data: unknown = JSON.parse(bad);
console.log(greet(data));
