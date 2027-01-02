const data: any = { size: "16" };
const size = data.size;
const bigger = size + 4;
console.log(bigger);

const input: unknown = "16";
if (typeof input === "string") {
  console.log(Number(input) + 4);
}

type Pay = "card" | "cash";

function label(pay: Pay) {
  if (pay === "card") return "Card";
  if (pay === "cash") return "Cash";
  const rest: never = pay;
  return rest;
}
console.log(label("cash"));
