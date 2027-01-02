// app/orders/[id]/page.tsx
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  const url = `${process.env.API}/orders/${id}`;
  const answer = await fetch(url);
  if (answer.status === 404) notFound();
  if (!answer.ok) throw new Error("API is down");
  const order = await answer.json();
  return <h1>{order.title}</h1>;
}
