class Animal {
  speak() { return "..."; }
}
class Dog extends Animal {
  speak() { return super.speak() + " Woof"; }
}

const rex = new Dog();
console.log(rex.speak());
