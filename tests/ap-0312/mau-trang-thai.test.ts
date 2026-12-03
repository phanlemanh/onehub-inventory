// Record ap-quyet-dinh-thiet-ke-0312, AC-1 (E1): on the light ground «thành công» is #028858 and «cảnh báo» #be5a02,
// each at least 4.5:1 on the page background; the dark block keeps the colours it had before the round (commit
// efb887f5), and design/tokens.json says the two new colours. Ledger row color-roles-status.
// CI checks out shallow, so the stylesheets of efb887f5 are copies in tests/fixtures/ap-0312, each held to the git blob
// id recorded when it was copied (`git rev-parse efb887f5:<path>`).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { contrastRatio, resolveCssColor } from "./css-color";

const SHEETS = ["src/styles/onehub.css", "src/app/globals.css"];
const BEFORE_COPIES: Record<string, string> = {
  "tests/fixtures/ap-0312/onehub-efb887f5.css": "1a9f09580f90ef21fa933ef61d153dc753095d5f",
  "tests/fixtures/ap-0312/globals-efb887f5.css": "cdef3d6b5867bcbe676697d3f6d6191d167a54c4",
};
const WANT_LIGHT = { success: "#028858", warning: "#be5a02" } as const;
type Role = keyof typeof WANT_LIGHT;

/** The git blob id of a file's bytes, the way `git hash-object` computes it. */
function blobId(bytes: Buffer): string {
  return createHash("sha1")
    .update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes]))
    .digest("hex");
}

const now = () => SHEETS.map((f) => readFileSync(f, "utf8")).join("\n");
const before = () =>
  Object.keys(BEFORE_COPIES)
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");

/** Every problem of the status colours in one stylesheet text and one tokens file; empty when all four cells hold. */
function problems(
  css: string,
  beforeCss: string,
  tokens: Record<string, { $value: string }>,
): string[] {
  const out: string[] = [];
  const background = resolveCssColor(css, ":root", "--background");
  for (const role of Object.keys(WANT_LIGHT) as Role[]) {
    const light = resolveCssColor(css, ":root", `--${role}`);
    if (light !== WANT_LIGHT[role]) out.push(`light ${role} is ${light}, want ${WANT_LIGHT[role]}`);
    const ratio = contrastRatio(light, background);
    if (ratio < 4.5) out.push(`${role} on background ${ratio.toFixed(1)} under 4.5`);
    const dark = resolveCssColor(css, ".dark", `--${role}`);
    const darkBefore = resolveCssColor(beforeCss, ".dark", `--${role}`);
    if (dark !== darkBefore) out.push(`dark ${role} is ${dark}, was ${darkBefore}`);
    const token = tokens[role]?.$value?.toLowerCase();
    if (token !== WANT_LIGHT[role]) out.push(`tokens.json ${role} stale`);
  }
  return out;
}

function tokensFile(): Record<string, { $value: string }> {
  const json = JSON.parse(readFileSync("design/tokens.json", "utf8"));
  return json.color ?? json;
}

describe("status colours on the light ground (AC-1)", () => {
  it("the copies of efb887f5 are byte-exact", () => {
    const changed = Object.entries(BEFORE_COPIES)
      .filter(([file, id]) => blobId(readFileSync(file)) !== id)
      .map(([file]) => file);
    expect(changed).toEqual([]);
  });

  it("holds the four cells: light success and warning are the new colours, dark keeps the old ones", () => {
    const css = now();
    const cells = (Object.keys(WANT_LIGHT) as Role[]).flatMap((role) => [
      [role, "light", resolveCssColor(css, ":root", `--${role}`)],
      [role, "dark", resolveCssColor(css, ".dark", `--${role}`)],
    ]);
    expect(cells).toHaveLength(4);
    expect(problems(css, before(), tokensFile())).toEqual([]);
  });

  it("each light colour reaches 4.5:1 on the background", () => {
    const css = now();
    const background = resolveCssColor(css, ":root", "--background");
    for (const role of Object.keys(WANT_LIGHT) as Role[]) {
      expect(
        contrastRatio(resolveCssColor(css, ":root", `--${role}`), background),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  describe("red direction, same functions", () => {
    const good = `:root { --background: #ffffff; --success: #028858; --warning: #be5a02; }
.dark { --success: #3dc085; --warning: #ff7a00; }`;
    const goodTokens = { success: { $value: "#028858" }, warning: { $value: "#be5a02" } };

    it("the good fixture passes", () => {
      expect(problems(good, good, goodTokens)).toEqual([]);
    });

    it("light success still on green-500", () => {
      const css = good.replace(
        "--success: #028858",
        "--onehub-green-500: #10a46c; --success: var(--onehub-green-500)",
      );
      expect(problems(css, good, goodTokens)).toContain("light success is #10a46c, want #028858");
    });

    it("a grey background breaks the ratio", () => {
      const css = good.replace("--background: #ffffff", "--background: #cecece");
      expect(problems(css, good, goodTokens)).toContain("warning on background 2.9 under 4.5");
    });

    it("tokens.json left on the old warning", () => {
      expect(problems(good, good, { ...goodTokens, warning: { $value: "#ff7a00" } })).toContain(
        "tokens.json warning stale",
      );
    });

    it("a changed dark colour is caught", () => {
      const css = good.replace(".dark { --success: #3dc085", ".dark { --success: #028858");
      expect(problems(css, good, goodTokens)).toContain("dark success is #028858, was #3dc085");
    });
  });
});
