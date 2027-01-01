class Animal {
  constructor(name) { this.name = name; }
  speak() { return "..."; }
}
class Dog extends Animal {
  speak() { return "Woof"; }
}

const rex = new Dog("Rex");
console.log(rex.name);
console.log(rex.speak());
