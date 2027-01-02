// app/products/[slug]/page.tsx
import { notFound } from "next/navigation";
import { getProduct } from "./products";

type Props = { params: Promise<{ slug: string }> };

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  return <h1>{product.name}</h1>;
}

export function generateStaticParams() {
  return [{ slug: "shoes" }, { slug: "bag" }];
}
