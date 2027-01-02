// app/shoes/like-button.tsx
"use client";

import { useState } from "react";
import { Heart } from "./heart";

type Props = { likes: number };

export function LikeButton({ likes }: Props) {
  const [count, setCount] = useState(likes);
  return (
    <button onClick={() => setCount(count + 1)}>
      <Heart /> {count}
    </button>
  );
}
