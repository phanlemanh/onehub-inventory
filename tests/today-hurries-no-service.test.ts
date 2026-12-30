// Opening Today reads who may be looked up on Zalo only when the page has a record to show it in. That reading marks the
// company's channel as looked at, and the Zalo service then asks the product every second for a minute
// (nhan-chu-nha-tu-hom-nay, decision 159).
import { beforeEach, expect, it, vi } from "vitest";

import { todaySource } from "../src/app/(app)/today/source";

const read = vi.hoisted(() => ({ today: vi.fn(), people: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/modules/identity/server", async (original) => ({
  ...(await original<typeof import("@/modules/identity/server")>()),
  databaseConfigured: () => true,
  currentSession: async () => null,
}));
vi.mock("@/modules/listings/server", async (original) => ({
  ...(await original<typeof import("@/modules/listings/server")>()),
  myToday: read.today,
}));
vi.mock("@/modules/messaging/server", async (original) => ({
  ...(await original<typeof import("@/modules/messaging/server")>()),
  myAsks: async () => null,
  myZaloPeople: read.people,
}));

const PEOPLE = { read: "who may be looked up" };
const UNIT = { listing: { id: "l-1" } };
const day = (items: unknown[], reminders?: unknown[]) =>
  read.today.mockResolvedValue({
    kind: "ready",
    data: { queue: { items, ...(reminders && { reminders: { items: reminders } }) } },
  });

beforeEach(() => {
  vi.clearAllMocks();
  read.people.mockResolvedValue(PEOPLE);
});

it("reads nobody for a page with no record to open", async () => {
  day([], []);
  expect((await todaySource({})).people).toBeNull();
  expect(read.people, "a page with nothing to open hurries the service").not.toHaveBeenCalled();
});

it.each([
  ["a unit on the list", [UNIT], [], {}],
  ["a unit among the reminders", [], [UNIT], {}],
  ["the unit the address names", [], [], { record: "l-9" }],
])("reads them for %s", async (_, items, reminders, query) => {
  day(items, reminders);
  expect((await todaySource(query)).people).toBe(PEOPLE);
  expect(read.people).toHaveBeenCalledTimes(1);
});
