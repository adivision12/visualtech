const user = { name: "Asha", home: { city: "Pune" } };
const copy = { ...user };
copy.name = "Ravi";
copy.home.city = "Delhi";

console.log(user.name);
console.log(user.home.city);
