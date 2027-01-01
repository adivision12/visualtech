let user = { name: "Asha" };
let list = [user];

user = null;
console.log(list.length);

list = null;
console.log("end");
