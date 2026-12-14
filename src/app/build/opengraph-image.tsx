import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "Training Planner — running plans built into Intervals.icu";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "Training Planner",
    subtitle: "Pick your poison. Higdon, Pfitzinger, SWAP or Daniels, synced to Intervals.icu and your watch.",
    label: "Running plans",
    photo: "1.jpg",
    size: "page",
    titleSize: 86,
  });
}
