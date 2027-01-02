import { findSubject } from "@/lib/catalog";
import { interviewSubjects } from "@/lib/interview";
import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "VisualTech";

export const generateStaticParams = () => interviewSubjects.map(({ slug }) => ({ subject: slug }));

export default async function Picture({ params }: { params: Promise<{ subject: string }> }) {
  const { shortName } = findSubject((await params).subject)!;
  return sharePicture(`${shortName} interview questions`, "Short answers in simple words, and a visual lesson for each one.");
}
