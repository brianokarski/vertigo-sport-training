import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "Vertigo Sport Knowledge Base";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "Methods",
    subtitle: "Borrowed from the greats. How every plan is built, week by week.",
    label: "Higdon · Pfitz · SWAP · Daniels",
    photo: "4.jpg",
    size: "page",
  });
}
