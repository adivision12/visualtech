const add = (a) => (b) => a + b;
const addTen = add(10);

console.log(addTen(1));
console.log(addTen(5));
console.log(add(2)(3));
