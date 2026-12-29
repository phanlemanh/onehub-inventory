// Row ZL-7: which photos of a conversation stand together, and what is said of a group that is in units already.
import { describe, expect, it } from "vitest";

import type { EntryView, PhotoOnLine } from "./conversation";
import { groupPhotos, marksOf } from "./photo-groups";

const START = Date.parse("2026-12-25T01:10:00.000Z");
let seq = 0;
const at = (seconds: number) => new Date(START + seconds * 1_000).toISOString();
const photo = (id: string, seconds: number, more: Partial<PhotoOnLine> = {}): EntryView => ({
  id,
  seq: (seq += 1),
  kind: "in",
  body: "photo",
  wroteAt: at(seconds),
  photo: { units: [], ...more },
});
const seenOnPhone = (id: string, seconds: number): EntryView => ({
  id,
  seq: (seq += 1),
  kind: "in",
  body: "photo",
  wroteAt: at(seconds),
});
const words = (id: string, seconds: number): EntryView => ({
  id,
  seq: (seq += 1),
  kind: "in",
  body: "text",
  text: "[Lời]",
  wroteAt: at(seconds),
});
const note = (id: string, seconds: number): EntryView => ({
  id,
  seq: (seq += 1),
  kind: "note",
  text: "[Ghi chú]",
  author: "[Tên] D",
  at: at(seconds),
});
const answer = (id: string, seconds: number): EntryView => ({
  id,
  seq: (seq += 1),
  kind: "out",
  text: "[Trả lời]",
  author: "[Tên] D",
  at: at(seconds),
  delivery: "delivered",
});
/** «a+b» is a group; anything else stands alone. */
const drawn = (entries: EntryView[]) =>
  groupPhotos(entries).map((one) =>
    one.kind === "photos" ? one.lines.map((line) => line.id).join("+") : `(${one.id})`,
  );

describe("photos that stand together", () => {
  it("less than five minutes apart, and no longer at five", () => {
    expect(drawn([photo("a", 0), photo("b", 299)])).toEqual(["a+b"]);
    expect(drawn([photo("a", 0), photo("b", 300)])).toEqual(["a", "b"]);
  });
  it("counted from the photo before, not from the first", () => {
    expect(drawn([photo("a", 0), photo("b", 200), photo("c", 400)])).toEqual(["a+b+c"]);
  });
  it("one side of a deal: photos somebody placed apart part again (row ZL-8a)", () => {
    const of = (id: string, side: "list" | "buyer" | "unclear") => ({ ...photo(id, 0), side });
    expect(
      drawn([of("a", "unclear"), of("b", "unclear"), of("c", "buyer"), of("d", "list")]),
    ).toEqual(["a+b", "c", "d"]);
  });
  it("one alone is a group of one", () => {
    expect(drawn([words("w", 0), photo("a", 1)])).toEqual(["(w)", "a"]);
  });
  it.each([
    ["words", words],
    ["a note", note],
    ["an answer", answer],
  ])("%s between them parts them", (_, between) => {
    expect(drawn([photo("a", 0), between("x", 1), photo("b", 2)])).toEqual(["a", "(x)", "b"]);
  });
  it("a photo seen on the phone alone never joins, and parts the others", () => {
    expect(drawn([photo("a", 0), seenOnPhone("old", 1), photo("b", 2)])).toEqual([
      "a",
      "(old)",
      "b",
    ]);
  });
  it("sent together, they stand in the order they were picked, whatever order they came in", () => {
    const set = (index: number) => ({ set: { id: "s", index } });
    expect(drawn([photo("a", 0, set(0)), photo("c", 0, set(2)), photo("b", 1, set(1))])).toEqual([
      "a+b+c",
    ]);
  });
  it("only neighbours of one set change places; a photo without a set keeps its own", () => {
    const of = (id: string, index: number) => ({ set: { id, index } });
    expect(
      drawn([
        photo("a1", 0, of("s", 1)),
        photo("a0", 0, of("s", 0)),
        photo("alone", 1),
        photo("b1", 2, of("t", 1)),
        photo("b0", 2, of("t", 0)),
      ]),
    ).toEqual(["a0+a1+alone+b0+b1"]);
  });
  it("a group keeps the name of its first message when a later photo joins it", () => {
    const [a, b] = [photo("a", 0), photo("b", 1)];
    const name = (entries: EntryView[]) => groupPhotos(entries)[0]!.id;
    expect(name([a, b])).toBe(name([a]));
  });
  it("leaves what it was given as it was", () => {
    const entries = [
      photo("b", 0, { set: { id: "s", index: 1 } }),
      photo("a", 0, { set: { id: "s", index: 0 } }),
    ];
    groupPhotos(entries);
    expect(entries.map(({ id }) => id)).toEqual(["b", "a"]);
  });
});

describe("what is said of a group", () => {
  const ONE = { listingId: "1", code: "S1.01-0905" };
  const TWO = { listingId: "2", code: "S1.01-1101" };
  const group = (...photos: Partial<PhotoOnLine>[]) => {
    const [drawing] = groupPhotos(photos.map((more, n) => photo(`p${n}`, n, more)));
    if (drawing?.kind !== "photos") throw new Error("not a group");
    return marksOf(drawing.lines);
  };
  it("in no unit: nothing, and the whole group may be added", () => {
    expect(group({}, {})).toEqual({ units: [], elsewhere: 0, untouched: true });
  });
  it.each([
    ["all of them in one unit", [{ units: [ONE] }, { units: [ONE] }], [{ ...ONE, count: 2 }], 0],
    ["one of them", [{ units: [ONE] }, {}], [{ ...ONE, count: 1 }], 0],
    [
      "in two units, some in both",
      [{ units: [ONE, TWO] }, { units: [TWO] }],
      [
        { ...ONE, count: 1 },
        { ...TWO, count: 2 },
      ],
      0,
    ],
    ["in a unit someone else keeps", [{ elsewhere: true }, {}], [], 1],
    ["in one's own and in another", [{ units: [ONE], elsewhere: true }], [{ ...ONE, count: 1 }], 1],
  ] as const)(
    "%s: one line for each unit, and never the whole group again",
    (_, photos, units, elsewhere) => {
      expect(group(...(photos as unknown as Partial<PhotoOnLine>[]))).toEqual({
        units,
        elsewhere,
        untouched: false,
      });
    },
  );
});
