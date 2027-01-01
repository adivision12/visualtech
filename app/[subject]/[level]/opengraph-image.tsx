import { findLevel, levelParams } from "@/lib/catalog";
import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "VisualTech";

export const generateStaticParams = levelParams;

export default async function Picture({ params }: { params: Promise<{ subject: string; level: string }> }) {
  const slugs = await params;
  const { subject, level } = findLevel(slugs.subject, slugs.level)!;
  return sharePicture(`${subject.shortName}: ${level.name}`, level.about);
}
