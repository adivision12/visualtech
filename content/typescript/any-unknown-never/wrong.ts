const input: unknown = "16";
console.log(input.length);

type Pay = "card" | "cash" | "voucher";

function label(pay: Pay) {
  if (pay === "card") return "Card";
  if (pay === "cash") return "Cash";
  const rest: never = pay;
  return rest;
}
