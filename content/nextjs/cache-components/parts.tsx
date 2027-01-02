// app/shoes/parts.tsx
import { cacheLife } from "next/cache";
import { cookies } from "next/headers";
import { getCart, getPrice } from "@/lib/db";

export async function Price() {
  "use cache";
  cacheLife("hours");
  const price = await getPrice();
  return <p>{price} €</p>;
}

export async function Cart() {
  const store = await cookies();
  const cart = await getCart(store.get("cart")?.value);
  return <p>Cart: {cart.length} pairs</p>;
}
