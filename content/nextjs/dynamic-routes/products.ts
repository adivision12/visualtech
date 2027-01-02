// app/products/[slug]/products.ts
const products: Record<string, { name: string }> = {
  shoes: { name: "Red shoes" },
  bag: { name: "Blue bag" },
  hat: { name: "Green hat" },
};

export async function getProduct(slug: string) {
  console.log("load", slug);
  return products[slug];
}
