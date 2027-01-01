const order = new Promise((done) => {
  setTimeout(() => done("tea"), 300);
});

order
  .then((x) => x + "!")
  .then((x) => console.log(x));

console.log("go");
