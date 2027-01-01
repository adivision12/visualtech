import { findLesson, lessonParams } from "@/lib/catalog";
import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "A visual lesson on VisualTech";

export const generateStaticParams = lessonParams;

export default async function Picture({ params }: { params: Promise<{ subject: string; level: string; lesson: string }> }) {
  const { subject, level, lesson } = await params;
  const { title, summary } = findLesson(subject, level, lesson);
  return sharePicture(title, summary);
}
