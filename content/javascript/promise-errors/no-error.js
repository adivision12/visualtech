Promise.resolve()
  .then(() => console.log("A"))
  .catch(() => console.log("no"))
  .then(() => console.log("B"));
