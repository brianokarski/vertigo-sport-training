import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "DreamLab — running plans built into Intervals.icu";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "DreamLab",
    subtitle: "Custom running plans from proven methodologies, built straight into Intervals.icu.",
    label: "Training plan generator",
    photo: "1.jpg",
    size: "home",
  });
}
