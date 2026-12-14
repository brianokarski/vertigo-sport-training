import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "Connect your AI to Intervals.icu with Vertigo MCP";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "Connect AI",
    subtitle: "Bring Vertigo into your AI chat. It reads your training and builds workouts on your calendar.",
    label: "Vertigo MCP",
    photo: "3.jpg",
    size: "page",
    titleSize: 86,
  });
}
