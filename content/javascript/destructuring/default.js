const user = { name: "Asha" };
const { name, city = "Pune" } = user;

console.log(name);
console.log(city);
