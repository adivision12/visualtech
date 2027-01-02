// app/sitemap.ts
import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";

type Sitemap = MetadataRoute.Sitemap;

export default async function sitemap(): Promise<Sitemap> {
  const products = await getProducts();
  return products.map((product) => ({
    url: `https://shop.com/products/${product.id}`,
  }));
}
