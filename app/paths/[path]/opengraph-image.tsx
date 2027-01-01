import { findPath, paths } from "@/lib/paths";
import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "A learning path on VisualTech";

export const generateStaticParams = () => paths.map(({ slug }) => ({ path: slug }));

export default async function Picture({ params }: { params: Promise<{ path: string }> }) {
  const { name, about } = findPath((await params).path)!;
  return sharePicture(name, about);
}
