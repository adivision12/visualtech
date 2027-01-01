const add = (a, b) => a + b;
const addTen = add.bind(null, 10);

console.log(addTen(1));
console.log(addTen(5));
