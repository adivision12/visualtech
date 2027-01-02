import { click } from "./button.js";
import { count } from "./cart.js";

console.log("app.js runs");
console.log("count:", count);

click();
console.log("count:", count);

try {
  count = 10;
} catch (error) {
  console.log(error.name);
}
