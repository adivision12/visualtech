try {
  setTimeout(() => {
    throw new Error("late");
  }, 0);
} catch (error) {
  console.log("caught");
}
console.log("next");
