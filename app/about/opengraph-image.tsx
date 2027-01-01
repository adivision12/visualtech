import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "About VisualTech";

export default function Picture() {
  return sharePicture("About VisualTech", "Why it exists, how it is built, and how the lessons are checked.");
}
