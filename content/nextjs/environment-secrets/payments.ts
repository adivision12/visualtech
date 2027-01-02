// lib/payments.ts
import "server-only";

export async function charge(amount: number) {
  const key = process.env.PAY_KEY;
  return fetch("https://pay.example/charge", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: JSON.stringify({ amount }),
  });
}
