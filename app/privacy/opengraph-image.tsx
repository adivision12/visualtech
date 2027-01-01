import { pictureSize, sharePicture } from "@/lib/share-picture";

export const size = pictureSize;
export const contentType = "image/png";
export const alt = "Privacy";

export default function Picture() {
  return sharePicture("Privacy", "No login, no ads, no tracking.");
}
