// Row ZL-2: the units beside a conversation. Which rows come back is measured on a database (tests/db/hop-thu-api.db.test.ts);
// here, what a row becomes.
import { expect, it, vi } from "vitest";

import { keepsListing, readKeptUnits, readUnitsById, readUnitsOfOwner } from "./kept-units";

it("keeps the order of the codes, a price as a number, and says nothing it does not know", async () => {
  const query = vi
    .fn()
    .mockResolvedValueOnce({
      rows: [
        { id: "b", status: "Incomplete", price: null, confirmed: null, owners: ["x"] },
        {
          id: "a",
          status: "Active",
          price: "32000000000",
          confirmed: new Date("2026-12-20T03:00:00Z"),
          owners: ["x", "y"],
        },
      ],
    })
    .mockResolvedValueOnce({
      rows: [
        { id: "a", code: "SA5 12.08" },
        { id: "b", code: "" },
      ],
    });
  expect(await readKeptUnits({ query })).toEqual([
    {
      listingId: "a",
      unitCode: "SA5 12.08",
      status: "Active",
      listPrice: 32_000_000_000,
      lastConfirmedAt: "2026-12-20T03:00:00.000Z",
      ownerContactIds: ["x", "y"],
    },
    {
      listingId: "b",
      unitCode: "",
      status: "Incomplete",
      listPrice: null,
      lastConfirmedAt: null,
      ownerContactIds: ["x"],
    },
  ]);
});

it("units by their id come without their owners, whom only a keeper reads", async () => {
  const query = vi
    .fn()
    .mockResolvedValueOnce({ rows: [{ id: "a", status: "Active", price: "1", confirmed: null }] })
    .mockResolvedValueOnce({ rows: [{ id: "a", code: "SA5 12.08" }] });
  expect(await readUnitsById({ query }, ["a"])).toEqual([
    {
      listingId: "a",
      unitCode: "SA5 12.08",
      status: "Active",
      listPrice: 1,
      lastConfirmedAt: null,
    },
  ]);
  expect(query.mock.calls[0]).toEqual([expect.not.stringContaining("listing_owners"), [["a"]]]);
});

it("the units of one owner are asked for by the owner, and come without them", async () => {
  const query = vi
    .fn()
    .mockResolvedValueOnce({ rows: [{ id: "a", status: "Active", price: null, confirmed: null }] })
    .mockResolvedValueOnce({ rows: [{ id: "a", code: "SA5 12.08" }] });
  const [unit] = await readUnitsOfOwner({ query }, "x");
  expect(unit).toMatchObject({ listingId: "a", unitCode: "SA5 12.08" });
  expect(unit).not.toHaveProperty("ownerContactIds");
  expect(query.mock.calls[0]).toEqual([expect.stringContaining("o.removed_at is null"), ["x"]]);
});

it("asks for no code when there is no unit", async () => {
  const query = vi.fn().mockResolvedValue({ rows: [] });
  expect(await readKeptUnits({ query })).toEqual([]);
  expect(query).toHaveBeenCalledExactlyOnceWith(expect.any(String), []);
});

it.each([
  ["a unit one keeps, also without an owner yet", [{ "?column?": 1 }], true],
  ["a unit somebody else keeps, or none", [], false],
])("%s", async (_what, rows, keeps) => {
  const query = vi.fn().mockResolvedValue({ rows });
  expect(await keepsListing({ query }, "a")).toBe(keeps);
  expect(query.mock.calls[0]![1]).toEqual(["a"]);
});
