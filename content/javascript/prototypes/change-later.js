const animal = { legs: 4 };
const dog = Object.create(animal);
animal.legs = 5;

console.log(dog.legs);
