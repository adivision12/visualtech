const user = Object.freeze({
  name: "Asha",
  home: { city: "Pune" },
});

user.home.city = "Delhi";
console.log(user.home.city);
