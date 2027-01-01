const list = [];
for (let i = 0; i < 2; i++) {
  list.push(() => i);
}

console.log(list[0]());
console.log(list[1]());
