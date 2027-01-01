const animal = { legs: 4 };
const dog = Object.create(animal);
dog.legs = 3;

console.log(dog.legs);
console.log(animal.legs);
