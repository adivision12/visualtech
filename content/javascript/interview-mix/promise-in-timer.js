setTimeout(() => {
  Promise.resolve().then(() => console.log("B"));
  console.log("A");
}, 0);
setTimeout(() => console.log("C"), 0);
