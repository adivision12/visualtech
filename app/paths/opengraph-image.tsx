import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "Learning paths";

export default function Picture() {
  return sharePicture("Learning paths", "A clear order of visual lessons for one goal.");
}
