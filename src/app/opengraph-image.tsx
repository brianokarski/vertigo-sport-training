import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "The dream is just the beginning. — Vertigo Sport";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "The dream is just the beginning.",
    subtitle: "Wake up and get it. Your plan, written for you and synced to your watch.",
    label: "Running plans",
    photo: "2.jpg",
    size: "page",
    titleSize: 78,
  });
}
