// app/products/[id]/page.tsx
import type { Metadata } from "next";
import { getProduct } from "@/lib/products";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(
  { params }: Props,
): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return {
    title: product.name,
    description: product.text,
    openGraph: {
      title: product.name,
      images: product.photo,
    },
  };
}

export default async function Page({ params }: Props) {
  const product = await getProduct((await params).id);
  return <h1>{product.name}</h1>;
}
