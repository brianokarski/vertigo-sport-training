import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "Vertigo Sport Knowledge Base";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "Knowledge Base",
    subtitle: "How DreamLab works: methodologies, workout formats and the coach behind it.",
    label: "Higdon · Pfitz · SWAP · Daniels",
    photo: "2.jpg",
    size: "page",
  });
}
