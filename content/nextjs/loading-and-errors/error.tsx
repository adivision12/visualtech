// app/orders/[id]/error.tsx
"use client";

type Props = { error: unknown; retry: () => void };

export default function OrderError({ retry }: Props) {
  return (
    <>
      <p role="alert">Something went wrong</p>
      <button onClick={() => retry()}>Try again</button>
    </>
  );
}
