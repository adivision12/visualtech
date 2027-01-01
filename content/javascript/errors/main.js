function pay(amount) {
  if (amount > 100) throw new Error("too much");
  return "paid";
}

try {
  console.log(pay(50));
  console.log(pay(500));
  console.log("after");
} catch (error) {
  console.log(error.message);
} finally {
  console.log("end");
}
