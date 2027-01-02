// Row chep-1-o-gui-khach, AC-1, AC-2, AC-3 and AC-6 on this lane's Postgres: a phone typed into a unit by any of the four
// roads (add, edit, give a waiting unit its project, import a file) is stored as typed and never reaches the text built
// for a customer, neither the copy nor the card of a chat. The doors are the real ones, under the API role.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { catalogAttributesOf } from "@/app/(app)/inventory-view";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { assignPendingUnitProject } from "@/modules/company-config/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import {
  answered,
  NO_CHOICES,
  settledOf,
  type FileAbout,
  type MarkedTable,
} from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { readInventory } from "@/modules/listings/inventory-read";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { customerCopies } from "@/modules/sharing";
import { publicParts } from "@/modules/sharing/public-unit";
import { unitCard } from "@/modules/sharing/unit-card";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3486";
const TYPED = "0900 000 012";
const PHONE = 900_000_012;
/** The digits of a text, its price line left aside: nine of them in a row are the sample number. */
const reaches = (text: string) =>
  text
    .split("\n")
    .filter((line) => !line.startsWith(PUBLIC_UNIT_WORDS.price))
    .join("\n")
    .replace(/[^\d\n]/g, "")
    .includes(String(PHONE));

const request = (path: string, method: string, body: unknown, cookie?: string) =>
  new Request(`${ORIGIN}/api/v1/${path}`, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

/** A company with one person signed in, and the doors a unit comes in by. */
async function company(suffix: string) {
  const w = await world(`chep_1_${suffix}`);
  worlds.push(w);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-chep-1", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const email = w.email.LA;
  await auth.requestCode(request("auth/code", "POST", { email }));
  const code = sent.sent.find((m) => m.email === email)?.text.match(/\b\d{6}\b/)?.[0];
  const session = await auth.verifyCode(request("auth/session", "POST", { email, code }));
  const cookie = (session.headers.get("set-cookie") ?? "").split(";")[0]!;
  await auth.chooseCompany(request("auth/session/company", "PUT", { companyId: w.A }, cookie));
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);

  const ready = () =>
    w.db.owner.query(
      `update listings set legal_status = coalesce(legal_status, 'Sổ hồng'),
         occupant_type = coalesce(occupant_type, 'Vacant'), standard_status = 'Active'`,
    );
  /** What a customer would get of each unit: the copy, the card, and the names of the fields left out. */
  const customer = async () => {
    await ready();
    const data = await asPerson(w, "LA", w.A, (q) => readInventory(q, w.id.LA));
    const catalog = catalogAttributesOf(data);
    return data.current.map((listing: Listing) => {
      const own = catalog[listing.id];
      const card = unitCard({ listing, ...(own ? { catalog: own } : {}) }, PUBLIC_UNIT_WORDS);
      return {
        listing,
        copy: customerCopies([listing], PUBLIC_UNIT_WORDS, catalog)[0]?.copyText ?? "no copy",
        card: "text" in card ? card.text : "no card",
        heldBack: publicParts(listing, own).heldBack,
      };
    });
  };
  return {
    w,
    cookie,
    customer,
    imports: keepingAll(createImportsHandlers({ door, withCompany })),
    adding: createAddListingHandlers({ door, withCompany } as never),
    listings: createListingsHandlers({ door, withCompany } as never),
  };
}
type Company = Awaited<ReturnType<typeof company>>;
type Seen = Awaited<ReturnType<Company["customer"]>>[number];

async function add(c: Company, unit: object, rest: object = {}) {
  const body = { unit, listPrice: "3 tỷ", ...rest };
  const res = await c.adding.add(request("listings", "POST", body, c.cookie));
  expect(res.status, await res.clone().text()).toBeLessThan(300);
}

/** The text has gone without the field, whole, and with the price; the unit still holds what was typed. */
function leftOut(seen: Seen | undefined, field: string, stored: unknown) {
  expect(seen, "the unit did not come in").toBeDefined();
  const { copy, card, heldBack, listing } = seen!;
  expect(reaches(copy), `a way to reach a person went out in the copy: ${field}`).toBe(false);
  expect(reaches(card), `a way to reach a person went out in the card: ${field}`).toBe(false);
  expect(copy, "the rest of the field went out").not.toMatch(/Mẫu/);
  expect(copy, "the clean fields are gone").toContain(PUBLIC_UNIT_WORDS.price);
  expect(card).toBe(copy);
  expect(heldBack).toEqual([field]);
  expect(JSON.stringify(listing), "the stored value changed").toContain(JSON.stringify(stored));
}

// The fields by the roads in, each pair a case below. Not a pair: a building by an edit or by a project given later, for
// those doors take no building; a number by a project given later, for that door takes the project alone.
describe("a phone typed by hand", () => {
  it("added with the unit: building, project, area, bedrooms", async () => {
    const c = await company("them");
    const building = `S1, chị Mẫu ${TYPED}`;
    const project = `[MAU] Khu, chị Mẫu ${TYPED}`;
    await add(c, { code: "AA-01", buildingText: building, unitText: "01" });
    await add(c, { code: "AA-02", project: { newSubdivisionName: project } });
    await add(c, { code: "AA-03" }, { unitAttributes: { livingArea: PHONE } });
    await add(c, { code: "AA-04", buildingText: "S1", unitText: "04" });
    await add(
      c,
      { code: "AA-05" },
      {
        // Only a home has bedrooms: the door drops them from a unit of no kind.
        unitAttributes: { propertySubType: "Condominium", bedroomsTotal: PHONE + 1 },
      },
    );
    const seen = await c.customer();
    const holding = (value: unknown) =>
      seen.find((s) => JSON.stringify(s.listing).includes(JSON.stringify(value)));
    leftOut(holding(building), "building", building);
    leftOut(holding(project), "project", project);
    leftOut(holding(PHONE), "livingArea", PHONE);
    leftOut(holding(PHONE + 1), "bedrooms", PHONE + 1);
    // Control: a clean building goes out.
    const clean = seen.find((s) => s.listing.buildingName === "S1");
    expect(clean?.copy).toContain(`${PUBLIC_UNIT_WORDS.building} S1`);
    expect(clean?.heldBack).toEqual([]);
  });

  it("edited into a unit that had none: project, bedrooms, area", async () => {
    const c = await company("sua");
    await add(c, { code: "BB-01" });
    const change = async (what: object) => {
      const [one] = (
        await c.w.db.owner.query<{ id: string; version: number }>(
          "select id::text, version from listings",
        )
      ).rows;
      const body = { version: one!.version, change: what };
      const res = await c.listings.change(
        request(`listings/${one!.id}`, "PATCH", body, c.cookie),
        one!.id,
      );
      expect(res.status, await res.clone().text()).toBeLessThan(300);
    };
    await change({
      field: "unitAttributes",
      propertySubType: "Condominium",
      bedroomsTotal: PHONE,
    });
    leftOut((await c.customer())[0], "bedrooms", PHONE);
    await change({
      field: "unitAttributes",
      propertySubType: "Condominium",
      bedroomsTotal: 2,
      livingArea: PHONE,
    });
    leftOut((await c.customer())[0], "livingArea", PHONE);
    await change({
      field: "unitAttributes",
      propertySubType: "Condominium",
      bedroomsTotal: 2,
      livingArea: 70,
    });
    const project = `[MAU] Khu B, chị Mẫu ${TYPED}`;
    await change({ field: "record", project: { newSubdivisionName: project } });
    leftOut((await c.customer())[0], "project", project);
  });

  it("given to a waiting unit as its project", async () => {
    const c = await company("gan");
    await add(c, { code: "DD-01" });
    const [unit] = (
      await c.w.db.owner.query<{ id: string }>("select id::text from company_pending_units")
    ).rows;
    const project = `[MAU] Khu, chị Mẫu ${TYPED}`;
    const run = ((f: never) =>
      withCompany(c.w.pool, { userId: c.w.id.LA, companyId: c.w.A }, f)) as never;
    await assignPendingUnitProject(run, { ids: [unit!.id], newSubdivisionName: project });
    leftOut((await c.customer())[0], "project", project);
  });
});

describe("a phone in a file", () => {
  const ACTIVE = label("StatusActive");
  const KIND = label("SubTypeCondominium");
  async function load(c: Company, headers: string[], rows: string[][]) {
    const origin = {
      fileName: "bang.xlsx",
      sheets: [{ name: "Sheet1", from: 0, to: rows.length, titleRows: [] }],
    };
    const see = async (about: FileAbout) => {
      const body = { headers, rows, choices: NO_CHOICES, about };
      const res = await c.imports.preview(request("imports/preview", "POST", body, c.cookie));
      expect(res.status).toBe(200);
      return (await res.json()) as MarkedTable;
    };
    const first = await see({ origin } as unknown as FileAbout);
    const lines = first.about?.lines ?? [];
    // Every project the company does not know yet is made, as the person who presses it does.
    const made = lines
      .filter((l) => l.why === "unknown-name")
      .map((l) => [
        l.id,
        { project: { choice: { newSubdivisionName: l.example }, name: l.example } },
      ]);
    const about = {
      origin,
      contexts: settledOf(answered(lines, Object.fromEntries(made) as never)),
    } as unknown as FileAbout;
    const marked = await see(about);
    const whole = { headers, rows, choices: NO_CHOICES, about };
    const open = await c.imports.open(
      request(
        "imports",
        "POST",
        {
          ...whole,
          fileName: "bang.xlsx",
          sheetName: "Sheet1",
          expected: { ...marked.counts, createCount: marked.createCount },
        },
        c.cookie,
      ),
    );
    expect(open.status, await open.clone().text()).toBe(201);
    const { id } = (await open.json()) as { id: string };
    const batch = { ...whole, batchNo: 0, rowOffset: 0, last: true };
    const res = await c.imports.batch(
      request(`imports/${id}/batches`, "POST", batch, c.cookie),
      id,
    );
    expect(res.status, await res.clone().text()).toBe(200);
  }

  it.each([
    ["building", "Tòa", `S1, chị Mẫu ${TYPED}`, "S1"],
    ["project", "Dự án", `[MAU] Khu Xanh, chị Mẫu ${TYPED}`, "[MAU] Khu Xanh"],
  ])("in the column of the %s", async (field, header, typed, clean) => {
    const c = await company(`nap_${field}`);
    await load(
      c,
      ["Mã căn", header, "Giá chào", "Trạng thái"],
      [
        ["S1.12.01", typed, "3 tỷ", ACTIVE],
        ["S1.12.02", clean, "4 tỷ", ACTIVE],
      ],
    );
    const seen = await c.customer();
    leftOut(
      seen.find((s) => JSON.stringify(s.listing).includes(JSON.stringify(typed))),
      field,
      typed,
    );
    // Control: the clean row of the same file keeps its field.
    expect(seen.some((s) => s.copy.includes(clean) && s.heldBack.length === 0)).toBe(true);
  });

  it.each([
    ["livingArea", "Diện tích", "70", "70 m²"],
    ["bedrooms", "PN", "2", "2 phòng ngủ"],
  ])("in the column of a number: %s", async (field, header, clean, said) => {
    const c = await company(`nap_${field.toLowerCase()}`);
    await load(
      c,
      ["Mã căn", "Loại hình", header, "Giá chào", "Trạng thái"],
      [
        ["S1.12.01", KIND, String(PHONE), "3 tỷ", ACTIVE],
        ["S1.12.02", KIND, clean, "4 tỷ", ACTIVE],
      ],
    );
    const seen = await c.customer();
    leftOut(
      seen.find((s) => JSON.stringify(s.listing).includes(String(PHONE))),
      field,
      PHONE,
    );
    // Control: the clean row of the same file keeps its number.
    expect(
      seen.some((s) => s.copy.includes(said) && s.heldBack.length === 0),
      "the clean number is gone",
    ).toBe(true);
  });
});
