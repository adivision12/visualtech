// app/csr/page.tsx
"use client";
import { useEffect, useState } from "react";

export default function ShoesPage() {
  const [price, setPrice] = useState(0);

  useEffect(() => {
    fetch("/api/price")
      .then((answer) => answer.json())
      .then(setPrice);
  }, []);

  return <p>{price ? `${price} €` : "Loading…"}</p>;
}
