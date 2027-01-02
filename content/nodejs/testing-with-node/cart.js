export function total(items) {
  let sum = 0;
  for (const item of items) sum += item.price;
  return sum;
}

export function pay(items, sendEmail) {
  sendEmail("asha@mail.com", `You paid ${total(items)}`);
}
