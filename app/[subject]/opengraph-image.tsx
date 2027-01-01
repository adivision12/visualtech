import { findSubject, subjects } from "@/lib/catalog";
import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "VisualTech";

export const generateStaticParams = () => subjects.map(({ slug }) => ({ subject: slug }));

export default async function Picture({ params }: { params: Promise<{ subject: string }> }) {
  const { name, about } = findSubject((await params).subject)!;
  return sharePicture(name, about);
}
