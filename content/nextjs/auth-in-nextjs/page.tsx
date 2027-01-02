// app/orders/page.tsx
import { revalidatePath } from "next/cache";
import { cancelOrder, getOrders } from "@/lib/orders";

async function cancel(form: FormData) {
  "use server";
  await cancelOrder(Number(form.get("id")));
  revalidatePath("/orders");
}

export default async function Page() {
  const orders = await getOrders();
  return (
    <main>
      <h1>Your orders</h1>
      {orders.map(({ id, name }) => (
        <form key={id} action={cancel}>
          {name} <button name="id" value={id}>Cancel</button>
        </form>
      ))}
    </main>
  );
}
