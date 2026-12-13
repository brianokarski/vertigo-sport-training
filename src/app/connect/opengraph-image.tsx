import { OG_CONTENT_TYPE, OG_SIZE, renderCard } from "@/lib/og/card";

export const alt = "Connect Claude to your Intervals.icu with VertigoMCP";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderCard({
    title: "Connect Claude",
    subtitle: "Plug your Intervals.icu into Claude. A coach that reads your training and builds your plan.",
    label: "VertigoMCP",
    photo: "3.jpg",
    size: "page",
  });
}
