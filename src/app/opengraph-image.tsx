import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when someone shares the app on WhatsApp, iMessage, Instagram or social media.
export const alt = "The Giving Well Du'a & Greetings Coach: say your du'as out loud, with confidence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const icon = await readFile(join(process.cwd(), "public/icon-512.png"));
  const iconSrc = `data:image/png;base64,${icon.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "#1a3324",
          padding: "70px 80px",
          gap: 60,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={iconSrc} width={300} height={300} style={{ borderRadius: 40 }} alt="" />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 30, letterSpacing: 4, color: "#b89550", textTransform: "uppercase" }}>
            The Giving Well
          </div>
          <div style={{ fontSize: 76, fontWeight: 700, color: "#f5f2eb", lineHeight: 1.05, marginTop: 14 }}>
            Du&apos;a Coach
          </div>
          <div style={{ fontSize: 38, color: "#f1e8d4", marginTop: 26, lineHeight: 1.3 }}>
            Say your du&apos;as, the athan and your prayer out loud, with one gentle tip at a time.
          </div>
          <div style={{ fontSize: 28, color: "#b89550", marginTop: 30 }}>Free for new Muslims · No account</div>
        </div>
      </div>
    ),
    size,
  );
}
