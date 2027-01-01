import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "Roadmap";

export default function Picture() {
  return sharePicture("Roadmap", "What is ready, and what comes next.");
}
