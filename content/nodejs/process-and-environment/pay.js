const [name, price] = process.argv.slice(2);
const key = process.env.PAY_KEY;

console.log("price:", typeof price);

if (!key) {
  console.log("no key");
  process.exit(1);
}

console.log(name, "has paid");
