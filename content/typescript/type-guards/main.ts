type User = { name: string };
function greet(user: User) {
  return `Hi ${user.name.toUpperCase()}`;
}

const good = '{ "name": "Asha" }';
const bad = '{ "fullName": "Ben" }';

const user = JSON.parse(bad) as User;
try {
  console.log(greet(user));
} catch (error) {
  console.log(String(error));
}

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null
    && "name" in value
    && typeof value.name === "string";
}

for (const text of [good, bad]) {
  const data: unknown = JSON.parse(text);
  if (isUser(data)) console.log(greet(data));
  else console.log("no user");
}
