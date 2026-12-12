// Row 16a E11 (AC-9), round 3 t11: the phone-button measure of the browser spec must not pass on an empty find. Three
// cases on the function itself: no unit box found, fewer buttons than boxes, a button for every box.
import { describe, expect, it } from "vitest";

import { COPY_COPY } from "../src/modules/sharing/ui/copy-text";
import { phoneButtonProblems } from "./e2e/chep-cho-khach-nut";

describe("đo nút điện thoại không xanh suông (E11, t11)", () => {
  it("no unit box found is named: a phone screen with units ticked has at least one box", () => {
    expect(phoneButtonProblems([], 0)).toEqual(["no unit box found to measure"]);
  });

  it("more boxes than per-unit buttons is named", () => {
    expect(
      phoneButtonProblems(
        [
          { name: COPY_COPY.share, height: 48 },
          { name: COPY_COPY.copyAll, height: 48 },
        ],
        2,
      ),
    ).toEqual(["phone buttons measured for 1 of 2 unit boxes"]);
  });

  it("a button for every box, each 44 px or more, has no problem", () => {
    expect(
      phoneButtonProblems(
        [
          { name: COPY_COPY.share, height: 44 },
          { name: COPY_COPY.copyOne, height: 48 },
          { name: COPY_COPY.copyAll, height: 52 },
        ],
        2,
      ),
    ).toEqual([]);
  });
});
