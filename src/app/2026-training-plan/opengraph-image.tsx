import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "Sample plan: Pfitz base to the Saddles 50";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "Base → Race",
    subtitle: "32 weeks from Pfitzinger base building to a 50-mile trail ultra.",
    label: "Sample plan",
    photo: "4.jpg",
    size: "page",
  });
}
