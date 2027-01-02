// app/api/stock/route.ts
import { revalidatePath } from "next/cache";
import { getStock, setStock } from "@/lib/stock";

export async function GET() {
  const stock = await getStock();
  return Response.json(stock);
}

export async function POST(request: Request) {
  const key = request.headers.get("x-key");
  if (key !== process.env.STOCK_KEY) {
    const error = "Wrong key";
    return Response.json({ error }, { status: 401 });
  }
  const { shoes } = await request.json();
  await setStock({ shoes });
  revalidatePath("/shop");
  return Response.json({ shoes });
}
