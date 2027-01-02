// A page of https://shop.com
const api = "https://api.com";

export async function showPrice() {
  const answer = await fetch(`${api}/price`);
  console.log(await answer.text());
}

export async function saveCart() {
  await fetch(`${api}/cart`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cups: 2 }),
  });
}
