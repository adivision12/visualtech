const user = { name: "Asha", home: { city: "Pune" } };
const copy = { ...user, home: { ...user.home } };
copy.name = "Ravi";
copy.home.city = "Delhi";

console.log(user.name);
console.log(user.home.city);
