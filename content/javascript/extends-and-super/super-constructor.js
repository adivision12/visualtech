class Animal {
  constructor(name) { this.name = name; }
}
class Dog extends Animal {
  constructor(name) {
    super(name);
    this.legs = 4;
  }
}

const rex = new Dog("Rex");
console.log(rex.name);
console.log(rex.legs);
