// app/orders/[id]/page.tsx
import { db } from "./database";

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  const { rows } = await db.query(
    "SELECT product FROM orders WHERE id = $1",
    [id],
  );
  console.log("Page runs");
  return (
    <main>
      <h1>Order {id}</h1>
      <p>{rows[0].product}</p>
    </main>
  );
}
