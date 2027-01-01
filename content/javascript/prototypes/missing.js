const animal = { legs: 4 };
const dog = Object.create(animal);

console.log(dog.wings);
console.log(Object.hasOwn(dog, "legs"));
