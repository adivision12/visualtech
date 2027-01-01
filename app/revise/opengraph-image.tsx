import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "Revise today";

export default function Picture() {
  return sharePicture("Revise today", "Lessons come back just before you forget them.");
}
