// app/checkout/checkout.tsx
"use client";

export function Checkout() {
  function pay() {
    console.log(process.env.NEXT_PUBLIC_MAP_KEY);
    console.log(process.env.PAY_KEY);
  }
  return <button onClick={pay}>Pay</button>;
}
