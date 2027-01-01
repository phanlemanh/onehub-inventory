// Record bam-quay-lai-giu-bo-loc (row BL-1): the grid asks nothing at a step the record frame has asked about. Which steps
// those are is the frame's own rule; the grid holds it in its own words, and here the two are held together.
import { describe, expect, it } from "vitest";

import * as panel from "@/components/candidate/record-panel";
import { openIn } from "@/modules/listings/ui/grid-visit";

/** Every word of the address the record panel names, read from the panel: a new one is asked about here by itself. */
const WORDS = Object.entries(panel)
  .filter(([name]) => name.endsWith("_PARAM"))
  .map(([, word]) => String(word));
const at = (search: string, pathname = "/inventory") => ({ pathname, search });
const ADDRESSES = [
  at(""),
  at("", "/home"),
  at("?status=Active"),
  at("?place=a&unit=b&filter=c:d&view=e"),
  ...WORDS.flatMap((word) => [
    at(`?${word}=1`),
    at(`?${word}=2`),
    at(`?${word}=1&status=Active`),
    at(`?${word}=1`, "/home"),
    ...WORDS.map((other) => at(`?${word}=1&${other}=1`)),
  ]),
];

describe("what an address opens beside the list", () => {
  it("reads the panel's words", () => {
    expect(WORDS).toEqual(
      expect.arrayContaining([panel.RECORD_PARAM, panel.DRAFT_PARAM, panel.SEND_PARAM]),
    );
  });
  it("is the same or another for the grid exactly where it is for the record frame", () => {
    const apart = ADDRESSES.flatMap((a) =>
      ADDRESSES.filter(
        (b) => (openIn(a) === openIn(b)) !== (panel.placeOf(a) === panel.placeOf(b)),
      ).map((b) => `${a.pathname}${a.search} and ${b.pathname}${b.search}`),
    );
    expect(apart, "the grid and the record frame differ").toEqual([]);
    // Control: the table has pairs of both kinds, and a filter alone is no other thing.
    const kinds = new Set(ADDRESSES.map((a) => openIn(a) === openIn(at("?status=Active"))));
    expect(kinds.size, "control: every pair is of one kind").toBe(2);
    expect(openIn(at("?record=1"))).toBe(openIn(at("?record=1&status=Active")));
  });
});
