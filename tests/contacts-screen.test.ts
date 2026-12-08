// Row 13a `lien-he-tren-luoi`: the one check of a typed contact, the sample rows of the Contacts screen and the sample
// door that keeps the server's rules (one number one contact, the version check, no removing an owner, merge).
import { describe, expect, it } from "vitest";

import {
  buildSampleContacts,
  contactInputProblems,
  phoneDigits,
  sampleContactRows,
  SAMPLE_VIEWER,
  type ContactInput,
} from "@/modules/contacts";
import { CONTACTS_COPY as C, sampleContactsDoor } from "@/modules/contacts/ui";

const listingIds = Array.from({ length: 40 }, (_, i) => `listing-${i + 1}`);
const data = () => buildSampleContacts({ companyId: "company-a", listingIds });
const unitOf = (id: string) => id.replace("listing-", "U");
const ok: ContactInput = {
  fullName: "[Tên] Khách 01",
  contactTypes: ["Buyer"],
  phones: ["0900 000 091"],
};

function door(scope: "own" | "company" | null = "own", seesOwnerPhones = false) {
  let n = 0;
  const seed = sampleContactRows({ data: data(), unitOf, scope, seesOwnerPhones });
  return { seed, door: sampleContactsDoor(seed, () => `new-${++n}`) };
}

describe("contactInputProblems", () => {
  it("a whole input has no problem", () => {
    expect(contactInputProblems(ok)).toEqual([]);
  });

  it("names each missing field", () => {
    expect(
      contactInputProblems({ fullName: " ", contactTypes: ["Agent"], phones: ["", " "] }),
    ).toEqual([
      { field: "fullName", why: "missing" },
      { field: "contactTypes", why: "missing" },
      { field: "phones", why: "missing" },
    ]);
  });

  it("refuses a long name, too many numbers, a bad number and a repeated one, at their place", () => {
    const phones = [
      "0900 000 001",
      "12",
      "0900000001",
      "0900 000 002",
      "0900 000 003",
      "0900 000 004",
    ];
    expect(
      contactInputProblems({ fullName: "x".repeat(101), contactTypes: ["Seller"], phones }),
    ).toEqual([
      { field: "fullName", why: "too-long" },
      { field: "phones", why: "too-many" },
      { field: "phones", why: "invalid", index: 1 },
      { field: "phones", why: "repeated", index: 2 },
    ]);
  });

  it("checks the e-mail, the source and the note, each at its field; empty ones are fine", () => {
    expect(contactInputProblems({ ...ok, email: "", leadSource: null, notes: "" })).toEqual([]);
    expect(
      contactInputProblems({ ...ok, email: "lien-he@example.com", leadSource: "Referral" }),
    ).toEqual([]);
    expect(
      contactInputProblems({
        ...ok,
        email: "khong co a cong",
        leadSource: "Somewhere",
        notes: "x".repeat(1001),
      }),
    ).toEqual([
      { field: "email", why: "invalid" },
      { field: "leadSource", why: "invalid" },
      { field: "notes", why: "too-long" },
    ]);
    expect(contactInputProblems({ ...ok, email: `${"x".repeat(250)}@a.vn` })).toEqual([
      { field: "email", why: "too-long" },
    ]);
  });

  it("thêm — contact-input: each typed case of AC-3, written in advance, is the problem of its own field", () => {
    const CASES: [string, Partial<ContactInput>, unknown[]][] = [
      ["tên rỗng", { fullName: "" }, [{ field: "fullName", why: "missing" }]],
      ["tên 101 ký tự", { fullName: "x".repeat(101) }, [{ field: "fullName", why: "too-long" }]],
      ["tên 100 ký tự", { fullName: "x".repeat(100) }, []],
      ["loại rỗng", { contactTypes: [] }, [{ field: "contactTypes", why: "missing" }]],
      [
        "loại ngoài bốn loại",
        { contactTypes: ["Agent"] as unknown as ContactInput["contactTypes"] },
        [{ field: "contactTypes", why: "missing" }],
      ],
      [
        "số sai khuôn",
        { phones: ["0900 000 0ab"] },
        [{ field: "phones", why: "invalid", index: 0 }],
      ],
      ["số sáu chữ số", { phones: ["090000"] }, [{ field: "phones", why: "invalid", index: 0 }]],
      [
        "số 11 chữ số",
        { phones: ["09000000123"] },
        [{ field: "phones", why: "invalid", index: 0 }],
      ],
      [
        "số trùng trong cùng liên hệ",
        { phones: ["0900 000 091", "+84 900 000 091"] },
        [{ field: "phones", why: "repeated", index: 1 }],
      ],
    ];
    const got = CASES.map(([name, change]) => [name, contactInputProblems({ ...ok, ...change })]);
    expect(got).toEqual(CASES.map(([name, , want]) => [name, want]));
  });

  it("phoneDigits keeps the valid numbers as digits, in order", () => {
    expect(phoneDigits(["0900 000 001", "", "abc", "0900.000.002"])).toEqual([
      "0900000001",
      "0900000002",
    ]);
  });
});

describe("sampleContactRows", () => {
  it("never puts a full number on a row, and keeps them apart", () => {
    const { rows, phones } = sampleContactRows({
      data: data(),
      unitOf,
      scope: "own",
      seesOwnerPhones: false,
    });
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(JSON.stringify(row)).not.toMatch(/0900\d{6}/);
      expect(row.phoneTail).toHaveLength(3);
      expect(phones[row.id]?.length).toBe(row.phoneCount);
    }
  });

  it("every third contact is someone else's; the own scope edits and reveals only its own", () => {
    const { rows } = sampleContactRows({
      data: data(),
      unitOf,
      scope: "own",
      seesOwnerPhones: false,
    });
    expect(rows[0]).toMatchObject({ mine: true, createdBy: SAMPLE_VIEWER, canReveal: true });
    expect(rows[1]).toMatchObject({ mine: false, canReveal: false });
    expect(rows[1]!.createdBy).not.toBe(SAMPLE_VIEWER);
  });

  it("mine follows the member in charge, not who added it: a handed-over contact is no longer the viewer's", () => {
    const { rows } = sampleContactRows({
      data: data(),
      unitOf,
      scope: "own",
      seesOwnerPhones: false,
    });
    const handed = rows.find(
      (r) => r.createdBy === SAMPLE_VIEWER && r.ownerMember !== SAMPLE_VIEWER,
    )!;
    expect(handed).toMatchObject({ mine: false, canReveal: false });
    for (const r of rows) expect(r.mine).toBe(r.ownerMember === SAMPLE_VIEWER);
  });

  it("viewOwnerPhone reveals an owner someone else made; the company scope reveals all", () => {
    const owners = sampleContactRows({
      data: data(),
      unitOf,
      scope: null,
      seesOwnerPhones: true,
    }).rows;
    const other = owners.find((r) => !r.mine && r.ownerOf.length > 0)!;
    expect(other.canReveal).toBe(true);
    expect(owners.filter((r) => r.ownerOf.length === 0).every((r) => !r.canReveal)).toBe(true);
    const lead = sampleContactRows({
      data: data(),
      unitOf,
      scope: "company",
      seesOwnerPhones: false,
    }).rows;
    expect(lead.every((r) => r.canReveal)).toBe(true);
  });
});

describe("sampleContactsDoor", () => {
  it("adds a contact at the head of the list, its own and revealable", async () => {
    const { door: d } = door();
    const added = await d.add(ok);
    expect(added).toMatchObject({
      kind: "saved",
      row: { id: "new-1", mine: true, phoneTail: "091" },
    });
    expect(d.rows()[0]!.id).toBe("new-1");
    expect(await d.reveal("new-1")).toEqual({ kind: "shown", phones: ["0900000091"] });
  });

  it("refuses an invalid input with its problems", async () => {
    const { door: d } = door();
    expect(await d.add({ ...ok, fullName: "" })).toMatchObject({ kind: "refused", why: "invalid" });
  });

  it("a number another contact keeps is refused at the typed place, with that contact", async () => {
    const { door: d, seed } = door();
    const taken = seed.rows[0]!;
    const number = seed.phones[taken.id]![0]!;
    const write = await d.add({ ...ok, phones: ["0900 000 092", number] });
    expect(write).toEqual({
      kind: "refused",
      why: "number-taken",
      taken: { id: taken.id, fullName: taken.fullName, index: 1 },
    });
  });

  it("an edit from an old version is a conflict that names who saved meanwhile", async () => {
    const { door: d, seed } = door();
    const row = seed.rows[0]!;
    const numbers = seed.phones[row.id]!;
    const first = await d.update(row.id, 1, { ...ok, phones: numbers });
    expect(first).toMatchObject({ kind: "saved", row: { version: 2, fullName: ok.fullName } });
    const second = await d.update(row.id, 1, {
      ...ok,
      fullName: "[Tên] Khách 02",
      phones: numbers,
    });
    expect(second).toMatchObject({ kind: "refused", why: "conflict", latest: { version: 2 } });
    expect((second as { by?: string }).by).toBeTruthy();
    expect(await d.update("nobody", 1, ok)).toEqual({ kind: "refused", why: "not-found" });
  });

  it("a contact that still owns units is not removed; one that owns none is", async () => {
    const { door: d, seed } = door();
    const owner = seed.rows.find((r) => r.ownerOf.length > 0)!;
    expect(await d.remove(owner.id)).toEqual({
      kind: "refused",
      why: "still-owner",
      units: owner.ownerOf.length,
    });
    const free = seed.rows.find((r) => r.ownerOf.length === 0)!;
    expect(await d.remove(free.id)).toEqual({ kind: "removed" });
    expect(d.rows().some((r) => r.id === free.id)).toBe(false);
    expect(await d.remove(free.id)).toEqual({ kind: "refused", why: "not-found" });
  });

  it("an edit keeps the member in charge unless one is sent, and moves mine with it", async () => {
    const { door: d, seed } = door("company");
    const row = seed.rows[0]!;
    const numbers = seed.phones[row.id]!;
    const kept = await d.update(row.id, 1, { ...ok, phones: numbers, email: "a@example.com" });
    expect(kept).toMatchObject({
      kind: "saved",
      row: { ownerMember: row.ownerMember, email: "a@example.com" },
    });
    const moved = await d.update(row.id, 2, {
      ...ok,
      phones: numbers,
      ownerMember: "[Tên] Đồng nghiệp 03",
    });
    expect(moved).toMatchObject({
      kind: "saved",
      row: { ownerMember: "[Tên] Đồng nghiệp 03", mine: false },
    });
  });

  it("a rename from the grid's cell changes the name alone, checks it, and keeps the version check", async () => {
    const { seed, door: d } = door();
    const own = seed.rows.find((r) => r.mine)!;
    expect(await d.rename(own.id, own.version, " ")).toEqual({
      kind: "refused",
      why: "invalid",
      problems: [{ field: "fullName", why: "missing" }],
    });
    const r = await d.rename(own.id, own.version, " [Tên] Đổi tên ");
    expect(r.kind).toBe("saved");
    const after = d.rows().find((x) => x.id === own.id)!;
    expect(after).toMatchObject({
      fullName: "[Tên] Đổi tên",
      phoneTail: own.phoneTail,
      version: own.version + 1,
    });
    expect((await d.rename(own.id, own.version, "[Tên] Cũ")).kind).toBe("refused");
  });

  it("lookup finds the contact that keeps a whole number, by id only", async () => {
    const { door: d, seed } = door();
    const row = seed.rows[2]!;
    expect(await d.lookup(seed.phones[row.id]![0]!)).toEqual({ kind: "found", id: row.id });
    expect(await d.lookup("0911111111")).toEqual({ kind: "none" });
  });

  it("reveal is refused where the viewer may not see the numbers", async () => {
    const { door: d, seed } = door();
    const other = seed.rows.find((r) => !r.canReveal)!;
    expect(await d.reveal(other.id)).toEqual({ kind: "refused", why: "forbidden" });
    expect(await d.reveal("nobody")).toEqual({ kind: "refused", why: "not-found" });
  });

  it("merge keeps one contact with the numbers, types and units of both", async () => {
    const { door: d, seed } = door("company");
    const [keep, gone] = [seed.rows[0]!, seed.rows[1]!];
    const merged = await d.merge(keep.id, gone.id);
    expect(merged.kind).toBe("saved");
    const row = (merged as { row: typeof keep }).row;
    expect(row.phoneCount).toBe(new Set([...seed.phones[keep.id]!, ...seed.phones[gone.id]!]).size);
    expect(row.ownerOf).toEqual([...new Set([...keep.ownerOf, ...gone.ownerOf])]);
    expect(row.contactTypes).toEqual([...new Set([...keep.contactTypes, ...gone.contactTypes])]);
    expect(d.rows().some((r) => r.id === gone.id)).toBe(false);
    expect(await d.merge(keep.id, keep.id)).toEqual({ kind: "refused", why: "not-found" });
  });
});

describe("CONTACTS_COPY", () => {
  it("builds its sentences from the names it is given", () => {
    expect(C.ownsMore("U1", 0)).toBe("U1");
    expect(C.ownsMore("U1", 2)).toBe("U1 +2");
    expect(C.morePhones(2)).toBe("+2 số");
    expect(C.removePhone(2)).toContain("2");
    expect(C.numberTaken("[Tên] A")).toContain("[Tên] A");
    expect(C.openTaken("[Tên] A")).toContain("[Tên] A");
    expect(C.saved("[Tên] A")).toContain("[Tên] A");
    expect(C.added("[Tên] A")).toContain("[Tên] A");
    expect(C.removed("[Tên] A")).toContain("[Tên] A");
    expect(C.stillOwner.why("[Tên] A", 2)).toContain("2 căn");
    expect(C.conflict.why("[Tên] B")).toContain("[Tên] B");
    expect(C.merge.description("[Tên] A")).toContain("[Tên] A");
    expect(C.merge.done("[Tên] A")).toContain("[Tên] A");
  });
});
