let a = { name: "Asha" };
let b = { name: "Ravi" };
a.friend = b;
b.friend = a;
console.log(a.friend.name);

a = null;
b = null;
console.log("end");
