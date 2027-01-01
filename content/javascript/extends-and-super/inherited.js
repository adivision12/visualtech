class Animal {
  speak() { return "..."; }
}
class Dog extends Animal {
  run() { return "fast"; }
}

const rex = new Dog();
console.log(rex.speak());
