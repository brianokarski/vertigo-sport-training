import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * Shared social / message share card (Open Graph, 1200×630).
 * Site typography: Walter Neue Extrafett headline, Van Dijk "sport", Simon Mono labels.
 * Fonts are TTF copies in /assets/fonts (next/og can't read woff2).
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const root = process.cwd();
const font = (file: string) => readFile(path.join(root, file));

async function photo(file: string): Promise<string> {
  const buf = await readFile(path.join(root, "public", file));
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

export async function renderCard(opts: {
  title: string;
  subtitle: string;
  label: string;
  photo: string; // file in /public
  /** Home headline is 1.25× the sub-page headline, like the site */
  size?: "home" | "page";
  /** Explicit headline px, for long titles that would crowd the card at the preset size */
  titleSize?: number;
}) {
  const [extrafett, normal, mono, vanDijk, img] = await Promise.all([
    font("assets/fonts/ABCWalterNeue-Extrafett.ttf"),
    font("assets/fonts/ABCWalterNeue-Normal.ttf"),
    font("assets/fonts/ABCSimonMono-Regular.ttf"),
    font("public/fonts/VanDijkRg.TTF"),
    photo(opts.photo),
  ]);
  const titleSize = opts.titleSize ?? (opts.size === "home" ? 130 : 104);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff", color: "#0a0a0a" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 780,
            height: "100%",
            padding: "56px 64px",
          }}
        >
          {/* Wordmark */}
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 34 }}>
            <span style={{ fontFamily: "Walter", fontWeight: 900, letterSpacing: "-0.02em" }}>VERTIGO</span>
            <span style={{ fontFamily: "VanDijk", marginLeft: 18, fontSize: 36 }}>sport</span>
          </div>

          {/* Headline block */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontFamily: "SimonMono",
                fontSize: 18,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#737373",
                marginBottom: 22,
              }}
            >
              {opts.label}
            </div>
            <div
              style={{
                fontFamily: "Walter",
                fontWeight: 900,
                fontSize: titleSize,
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              {opts.title}
            </div>
            <div
              style={{
                fontFamily: "Walter",
                fontWeight: 400,
                fontSize: 30,
                lineHeight: 1.3,
                color: "#737373",
                marginTop: 26,
                maxWidth: 640,
              }}
            >
              {opts.subtitle}
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "2px dashed #d4d4d4",
              paddingTop: 20,
              fontFamily: "SimonMono",
              fontSize: 17,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#737373",
            }}
          >
            <span>vertigorunning.com</span>
            <span>P.ositive M.ental A.ttitude</span>
          </div>
        </div>

        {/* Photo panel */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} width={420} height={630} style={{ width: 420, height: 630, objectFit: "cover" }} alt="" />
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Walter", data: extrafett, weight: 900, style: "normal" },
        { name: "Walter", data: normal, weight: 400, style: "normal" },
        { name: "SimonMono", data: mono, weight: 400, style: "normal" },
        { name: "VanDijk", data: vanDijk, weight: 400, style: "normal" },
      ],
    }
  );
}
