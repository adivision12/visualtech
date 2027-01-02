const { count, add, now } = require("./counter.cjs");

add();
console.log("require:", count);
console.log("now():", now());

require("./page.mjs");
