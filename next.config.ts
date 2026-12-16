import type { NextConfig } from "next";

// A second dev server in the same checkout (the database browser tests of row 8, playwright.db.config.ts) needs its
// own build folder — Next.js allows one `next dev` per build folder — and its own tsconfig (NEXT_TSCONFIG, written by
// that config outside the build folder, which Turbopack does not read), so the dev server records its build folder
// there instead of rewriting the repository's tsconfig.json.
const distDir = process.env["NEXT_DIST_DIR"];

/** The company layer's parts with an address of their own under /settings (row IA-1), in the column's order. */
export const LAYER_PART_ADDRESSES = [
  "labels",
  "fields",
  "aliases",
  "pending-units",
  "templates",
  "fee-schedule",
] as const;

const config: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // The account menu sits at the foot of the App Shell's rail, bottom left: the dev-only indicator goes the other side.
  // The browser tests turn it off (playwright.config.ts): at 1024 its «Compiling» badge grew over the call mode's save
  // button and took the click (ghi-cuoc-goi.spec.ts:182). With it off Next.js still shows compile and runtime errors.
  devIndicators: process.env["E2E_DEV_INDICATOR"] === "off" ? false : { position: "bottom-right" },
  // The settings entry's root opens the first place of the person's group, before any page streams: Profile since row
  // IA-2 (owner, 2026-12-08, Hỏi-1 lối A), Appearance before it (row IA-1).
  async redirects() {
    // TRIAL: the sample company has no signed-in person, so the settings open at the one place it can show.
    return [{ source: "/settings", destination: "/settings/appearance", permanent: false }];
  },
  // Each part of the company layer has its own address under the settings entry (row IA-1); one page draws them all,
  // reading the part from the query. The list is the company layer's shown parts, held equal by tests/mot-cho-cai-dat.
  async rewrites() {
    return [
      {
        source: `/settings/:part(${LAYER_PART_ADDRESSES.join("|")})`,
        destination: "/settings/company-layer?part=:part",
      },
    ];
  },
  ...(distDir
    ? {
        distDir,
        ...(process.env["NEXT_TSCONFIG"]
          ? { typescript: { tsconfigPath: process.env["NEXT_TSCONFIG"] } }
          : {}),
      }
    : {}),
};

export default config;
