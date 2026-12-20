// Record ngan-goi-hoi-truoc-khi-bo, E9 (G-1912-106): the words of every red control — the red button and the red item
// of a «…» menu — reach 4.5:1 on their own tint, at rest, under the pointer and pressed. This file holds the arithmetic
// and the one rule of the stylesheet; tests/e2e/nut-do-du-tuong-phan.spec.ts measures the controls in a real browser,
// light and dark.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { buttonVariants } from "@/components/ui/button";

import { contrastRatio, resolveCssColor } from "./ap-0312/css-color";

const css = () =>
  ["src/styles/onehub.css", "src/app/globals.css"].map((f) => readFileSync(f, "utf8")).join("\n");

/** `over` laid on `under` at `alpha`, as the browser composites a translucent ground. */
function laid(over: string, under: string, alpha: number): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(ch(over, i) * alpha + ch(under, i) * (1 - alpha)))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** The tints of the red controls in light: a menu item at rest, a button at rest or an item picked, a button hovered. */
const TINTS = { "no tint": 0, "tint 10%": 0.1, "tint 20%": 0.2 };
const GROUNDS = ["--background", "--popover", "--card", "--muted"];

function tooFaint(sheet: string, words: string): string[] {
  const red = resolveCssColor(sheet, ":root", "--destructive");
  return GROUNDS.flatMap((ground) =>
    Object.entries(TINTS).flatMap(([name, alpha]) => {
      const under = laid(red, resolveCssColor(sheet, ":root", ground), alpha);
      const ratio = contrastRatio(resolveCssColor(sheet, ":root", words), under);
      return ratio >= 4.5 ? [] : [`red words on ${ground}, ${name}: ${ratio.toFixed(2)}`];
    }),
  );
}

/** The colour role the stylesheet gives the words of a red control, or the library's own when it gives none. */
function roleOf(sheet: string, selector: string): string {
  for (const m of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!(m[1] ?? "").split(",").some((s) => s.trim().endsWith(selector))) continue;
    const role = /(?:^|;|\s)color:\s*var\((--[\w-]+)\)/.exec(m[2] ?? "")?.[1];
    if (role) return role;
  }
  return "--destructive";
}

const RED = {
  button: String.raw`.group\/button.text-destructive`,
  "menu item": String.raw`.group\/dropdown-menu-item[data-variant="destructive"]`,
  "menu item icon": String.raw`.group\/dropdown-menu-item[data-variant="destructive"] > svg`,
};

describe("red: the words of red controls", () => {
  for (const [name, selector] of Object.entries(RED))
    it(`${name}: 4.5:1 on the 12 light grounds`, () => {
      expect(tooFaint(css(), roleOf(css(), selector))).toEqual([]);
    });

  it("the library's own red is the one that fails, at rest and under the pointer", () => {
    const faint = tooFaint(css(), "--destructive");
    expect(faint).toContain("red words on --popover, tint 10%: 4.05");
    expect(faint).toContain("red words on --popover, tint 20%: 3.47");
  });

  it("the rule takes the red button and no other look of the button", () => {
    const taken = (
      ["default", "outline", "secondary", "ghost", "destructive", "link"] as const
    ).filter((variant) => {
      const classes = buttonVariants({ variant }).split(/\s+/);
      return classes.includes("group/button") && classes.includes("text-destructive");
    });
    expect(taken).toEqual(["destructive"]);
  });

  it("the library still marks the red menu item the way the rule reads it", () => {
    const source = readFileSync("src/components/ui/dropdown-menu.tsx", "utf8");
    expect(source).toContain("group/dropdown-menu-item");
    expect(source).toContain("data-variant={variant}");
  });
});
