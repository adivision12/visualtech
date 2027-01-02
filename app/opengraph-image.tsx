import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "VisualTech: see how code thinks, one step at a time";

export default function Picture() {
  return sharePicture("See how code thinks", "Algorithms, JavaScript, React, Node.js and system design, one step at a time.");
}
