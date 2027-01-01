function keep() {
  const user = { name: "Asha" };
  return () => user.name;
}

const read = keep();
console.log(read());
