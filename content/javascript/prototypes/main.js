const animal = {
  legs: 4,
  eat() { return "yum"; },
};
const dog = Object.create(animal);
dog.name = "Rex";

console.log(dog.name);
console.log(dog.legs);
console.log(dog.eat());
