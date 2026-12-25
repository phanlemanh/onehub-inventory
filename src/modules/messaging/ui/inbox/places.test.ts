// Row ZL-3 (AC-1): the three places of the inbox, each at an address of its own.
import { expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import { emptyPlace, inPlace, inboxPlaces, placeHref, placeOf } from "./places";

it("whoever may assign starts at what nobody looks after; an address says another place", () => {
  expect(placeOf(null, true)).toBe("unassigned");
  expect(placeOf("mine", true)).toBe("mine");
  expect(placeOf("all", true)).toBe("all");
  expect(placeOf("unassigned", true)).toBe("unassigned");
  expect(placeOf("somewhere", true)).toBe("unassigned");
});

it("whoever may not assign has their own list only, whatever the address says", () => {
  for (const said of [null, "all", "unassigned", "mine"])
    expect(placeOf(said, false), "places shown to a list agent").toBe("mine");
});

it("three places, in the owner's order, none with a number, each address leading back to its place", () => {
  const places = inboxPlaces();
  expect(places.map((place) => place.title).join(""), "a place with a number").not.toMatch(/\d/);
  expect(places.map((place) => place.title)).toEqual([
    LABELS.ScopeOwn.pref,
    LABELS.UnassignedConversations.pref,
    "Tất cả",
  ]);
  expect(places.map((place) => place.href)).toEqual([
    "/inbox?place=mine",
    "/inbox",
    "/inbox?place=all",
  ]);
  for (const place of ["mine", "unassigned", "all"] as const) {
    const said = new URL(placeHref(place), "http://x").searchParams.get("place");
    expect(placeOf(said, true)).toBe(place);
  }
});

it("a list shows the conversations of its place, and an empty place leads to the next one", () => {
  const d = { userId: "d", name: "[Tên] D", how: "unit" as const };
  const rows = [
    { id: "a", inCharge: [d] },
    { id: "x", inCharge: [] },
  ];
  const ids = (place: Parameters<typeof inPlace>[1], me = "g") =>
    inPlace(rows, place, me).map((row) => row.id);
  expect(ids("unassigned")).toEqual(["x"]);
  expect(ids("all")).toEqual(["a", "x"]);
  expect(ids("mine")).toEqual([]);
  expect(ids("mine", "d")).toEqual(["a"]);
  expect(emptyPlace("unassigned")).toEqual({
    says: "Cuộc nào cũng đã có người lo.",
    next: { title: "Tất cả", href: "/inbox?place=all" },
  });
  expect(emptyPlace("mine")).toEqual({
    says: "Chưa có cuộc nào của bạn.",
    next: { title: LABELS.UnassignedConversations.pref, href: "/inbox" },
  });
  // «All» holds every conversation: when it is empty the inbox is, and row ZL-2 says so.
  expect(emptyPlace("all")).toBeNull();
});
