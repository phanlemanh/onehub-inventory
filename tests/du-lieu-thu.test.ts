// The plan of the trial data (tests/db/du-lieu-thu.ts, `make du-lieu-thu`): built without a database, the same every
// time, every row in the one trial company, and no real personal data. The load itself is tests/db/du-lieu-thu.db.test.ts.
import { describe, expect, it } from "vitest";

import {
  TRIAL_KINDS,
  TRIAL_PEOPLE,
  buildTrialPlan,
  maskEmail,
  planCounts,
  readOwnerEmail,
  type TrialPlan,
} from "./db/du-lieu-thu";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const AGENT = "33333333-3333-4333-8333-333333333333";
const KEEPER = "44444444-4444-4444-8444-444444444444";

const planFor = (company: string): TrialPlan =>
  buildTrialPlan(company, { listAgent: AGENT, keeperId: () => KEEPER });

const allIds = (p: TrialPlan): string[] => [
  ...p.listingIds,
  ...[...p.sellers, ...p.buyers].map((c) => c.id),
  ...p.owners.map((o) => o.id),
  ...p.links.map((l) => l.id),
];

describe("trial data plan", () => {
  it("is the same on every run, so a second load finds every row", () => {
    // Arrange, Act
    const first = planFor(A);
    const again = planFor(A);

    // Assert
    expect(again).toEqual(first);
  });

  it("gives another company none of its ids or link codes", () => {
    const a = planFor(A);
    const b = planFor(B);

    const shared = allIds(a).filter((id) => allIds(b).includes(id));
    expect(shared).toEqual([]);
    expect(a.links.map((l) => l.code)).not.toContain(b.links[0]!.code);
  });

  it("writes every listing into the one company and links only its own listings", () => {
    const p = planFor(A);

    expect(new Set(p.listings.map((s) => s.values[1]))).toEqual(new Set([A]));
    const own = new Set(p.listingIds);
    for (const o of p.owners) expect(own.has(o.listingId)).toBe(true);
    for (const l of p.links) for (const id of l.listingIds) expect(own.has(id)).toBe(true);
    for (const c of p.calls) expect(own.has(c.listingId)).toBe(true);
  });

  it("holds every listing state, owners and buyers, every call outcome and sent links", () => {
    const p = planFor(A);
    const states = new Set(
      p.listings.filter((s) => /insert into listings/.test(s.text)).map((s) => s.values[2]),
    );

    expect(states).toEqual(
      new Set(["Incomplete", "Active", "Pending", "Hold", "Closed", "Withdrawn"]),
    );
    expect(p.sellers.length).toBeGreaterThan(0);
    expect(p.buyers.length).toBeGreaterThan(0);
    expect(new Set(p.calls.map((c) => c.outcome)).size).toBe(6);
    expect(p.links.some((l) => l.openCount > 0)).toBe(true);
    expect(p.links.some((l) => l.openCount === 0)).toBe(true);
  });

  it("counts every kind for the dry run", () => {
    const counts = planCounts(planFor(A));

    for (const k of TRIAL_KINDS) expect(counts[k], k).toBeGreaterThan(0);
  });

  it("uses only placeholder names, 0900 000 0xx numbers and example.test addresses", () => {
    const p = planFor(A);

    for (const c of [...p.sellers, ...p.buyers]) {
      expect(c.fullName).toMatch(/^\[Tên\]/);
      for (const n of c.phones.split(", ")) expect(n).toMatch(/^09000000\d\d$/);
    }
    for (const l of p.links) if (l.recipientName) expect(l.recipientName).toMatch(/^\[Tên\]/);
    for (const person of Object.values(TRIAL_PEOPLE)) {
      expect(person.email).toMatch(/@example\.test$/);
      expect(person.name).toMatch(/^\[Tên\]/);
    }
  });

  it("makes link codes of the shape the database checks", () => {
    for (const l of planFor(A).links) expect(l.code).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });
});

describe("the owner's address", () => {
  it("is read in lower case and never printed whole", () => {
    const email = readOwnerEmail("  Chu.Kho+thu@Example.TEST ");

    expect(email).toBe("chu.kho+thu@example.test");
    expect(maskEmail(email!)).toBe("c***@example.test");
  });

  it("is optional, and refused when it is not an address", () => {
    expect(readOwnerEmail(undefined)).toBeNull();
    expect(readOwnerEmail("  ")).toBeNull();
    expect(() => readOwnerEmail("khong-phai-thu")).toThrow(/không phải một địa chỉ e-mail/);
  });
});
