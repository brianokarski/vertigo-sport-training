import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "The dream is always the same. — Vertigo Sport";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "The dream is always the same.",
    subtitle: "Wake up and chase it. Every interval, pushed to your watch.",
    label: "DreamLab · Running plans",
    photo: "2.jpg",
    size: "page",
    titleSize: 78,
  });
}
