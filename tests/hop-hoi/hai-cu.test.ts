// Row hop-hoi-mot-cach-tra-loi, beside AC-11: a browser test that means two presses close together writes their times into
// them (tests/e2e/hai-cu.ts). Waited for instead, the pause is as long as the machine makes it, and the case is red on a busy
// one for no fault of the product: main, 27/12/2026, three cases in two files. This reads every browser test, so that the
// next one is found here and not there. It sees presses made by Playwright itself, one right after the other or with a wait in
// between; it does not see one made through a helper of the file, nor a page whose clock is held still, which needs none.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const FOLDERS = ["tests/e2e", "tests/e2e-db"];
const PRESS = /(?:\bmouse\.(?:click|down)|\btouchscreen\.tap|\.tap|\.click)\(/;
/** At a place on the screen: two of these in a row are a double one. A button is waited for, so two of those are two steps. */
const AT_A_PLACE = /\b(?:mouse|touchscreen)\./;
const WAIT = /\bwaitForTimeout\(/;
/** A line that is no step of its own: a brace, a branch, a comment. */
const NO_STEP = /^(?:$|\/\/|\*|\/\*|\}|if \()/;

/** The lines where the second of two presses is made, with nothing between them but a wait, or nothing at all. */
function waitedFor(source: string): number[] {
  const found: number[] = [];
  let before: { text: string; waited: boolean } | null = null;
  source.split("\n").forEach((line, i) => {
    const text = line.trim();
    if (NO_STEP.test(text)) return;
    if (PRESS.test(text)) {
      if (before && (before.waited || (before.text === text && AT_A_PLACE.test(text))))
        found.push(i + 1);
      before = { text, waited: false };
    } else if (before && WAIT.test(text)) before = { ...before, waited: true };
    else before = null;
  });
  return found;
}

describe("two presses close together", () => {
  it("every browser test writes their times into them", () => {
    const files = FOLDERS.flatMap((folder) =>
      readdirSync(folder)
        .filter((f) => f.endsWith(".ts"))
        .map((f) => join(folder, f)),
    );
    expect(files.length).toBeGreaterThan(150);
    const waited = files.flatMap((f) =>
      waitedFor(readFileSync(f, "utf8")).map((line) => `${f}:${line}`),
    );
    expect(waited, "two presses that are as far apart as the machine makes them").toEqual([]);
  });

  it.each([
    [
      "a wait",
      "await page.mouse.click(x, y);\nawait page.waitForTimeout(gap);\nawait page.mouse.click(x, y);",
      [3],
    ],
    [
      "a wait in a branch",
      "await page.touchscreen.tap(x, y);\nif (gap !== null) {\n  await page.waitForTimeout(gap);\n  await page.touchscreen.tap(x, y);\n}",
      [4],
    ],
    ["nothing", "await page.touchscreen.tap(x, y);\nawait page.touchscreen.tap(x, y);", [2]],
    ["nothing, on a button that is waited for", "await next.click();\nawait next.click();", []],
    [
      "something read",
      "await a.click();\nawait expect(b).toBeVisible();\nawait page.waitForTimeout(90);\nawait b.click();",
      [],
    ],
    [
      "a clock held still",
      "await page.mouse.click(x, y);\nawait page.clock.runFor(80);\nawait page.mouse.click(x, y);",
      [],
    ],
    [
      "their times written into them",
      "await press(at);\nawait page.waitForTimeout(gap);\nawait press(at, gap);",
      [],
    ],
  ])("with %s between them", (_, source, lines) => {
    expect(waitedFor(source)).toEqual(lines);
  });
});
