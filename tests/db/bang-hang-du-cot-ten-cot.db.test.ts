// Row 3i, AC-1 and AC-11 through the doors of /api/v1/company-layer, on this lane's Postgres: the company gives its own
// words to the property type, floor and direction columns, and a field of its own never takes their names. People sign in
// through the real door; the owner connection writes only the field that had the name before the rule.
import { afterEach, describe, expect, it, vi } from "vitest";

import { attributeHeaders } from "@/app/(app)/inventory/attribute-headers";
import { label, labelOverrides } from "@/modules/company-config";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { openDoor } from "@/modules/identity/action-door";
import { tokenFrom } from "@/modules/identity/http";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES, type Choices, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { listingIdOf } from "@/modules/imports/server";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { cookie, doorOf, offer, send } from "./can-cu-tra-gia-world";
import { keepingAll } from "./cot-cho-cua";

// The imports' server door guards itself with "server-only"; outside Next.js there is nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const URL = "http://127.0.0.1:3492/api/v1/company-layer";
interface Layer {
  labels: { id: string; concept: string; label: string }[];
  fields: { code: string; name: string; options: string[] }[];
}

async function scene(suffix: string) {
  const w = await world(`ten_cot_${suffix}`);
  worlds.push(w);
  const h = createCompanyLayerHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const as = async (who: Person, company = w.A) => {
    const c = await cookie(w, who, company);
    const said = async (res: Response) => ({ status: res.status, body: await res.json() });
    return {
      add: async (part: string, body: unknown) =>
        said(await h.add(send(`${URL}/${part}`, "POST", body, c), part)),
      edit: async (part: string, id: string, body: unknown) =>
        said(await h.edit(send(`${URL}/${part}/${id}`, "PATCH", body, c), part, id)),
      retire: async (part: string, id: string) =>
        said(await h.retire(send(`${URL}/${part}/${id}/retire`, "POST", undefined, c), part, id)),
      layer: async () => (await said(await h.read(send(URL, "GET", undefined, c)))).body as Layer,
    };
  };
  return { w, as };
}

const COLUMNS = [
  ["PropertySubType", "propertySubType", "Kiểu nhà"],
  ["UnitFloorLocation", "floor", "Lầu"],
  ["DirectionFaces", "directionFaces", "Hướng cửa"],
] as const;
const STANDARD = {
  propertySubType: "Loại hình",
  floor: "Tầng",
  directionFaces: "Hướng",
};
const field = (name: string, options?: string[]) => ({
  name,
  kind: options ? "single_select" : "text",
  options: options ?? [],
});

describe("doi-chu-ba-cot", () => {
  it("doi-chu-ba-cot: each word is kept by the door and read by the grid's title; another company keeps the standard one, and retiring it brings the standard one back", async () => {
    const { as } = await scene("chu");
    const admin = await as("CA");
    const other = await as("Y", worlds[0]!.B);
    const titles = async (who: typeof admin) =>
      attributeHeaders(labelOverrides((await who.layer()).labels));
    expect(await titles(admin)).toEqual(STANDARD);
    for (const [concept, key, words] of COLUMNS) {
      const made = await admin.add("labels", { concept, label: words });
      if (made.status !== 201)
        throw new Error(
          `doi-chu-ba-cot: ${label(concept)} không đổi được chữ (${JSON.stringify(made.body)})`,
        );
      expect(await titles(admin), words).toEqual({ ...STANDARD, [key]: words });
      expect(await titles(other), "sàn khác").toEqual(STANDARD);
      expect((await admin.retire("labels", made.body.id)).status).toBe(200);
      expect(await titles(admin), "bỏ chữ riêng").toEqual(STANDARD);
    }
  });

  it("doi-chu-ba-cot: a person without the right is refused for each column, and nothing is kept", async () => {
    const { w, as } = await scene("quyen");
    const agent = await as("BA");
    for (const [concept, , words] of COLUMNS)
      expect((await agent.add("labels", { concept, label: words })).status, concept).toBe(403);
    expect((await w.db.owner.query("select 1 from company_labels")).rows).toEqual([]);
  });
});

describe("truong-trung-ten-cot", () => {
  it("truong-trung-ten-cot: no field takes one of the three names, in any case and spacing; «Tầng hầm» is taken", async () => {
    const { as } = await scene("truong");
    const admin = await as("CA");
    for (const name of ["Loại hình", "TẦNG", "  hướng ", "loại   HÌNH"]) {
      const said = await admin.add("fields", field(name));
      if (said.status !== 400 || said.body.error !== "name-taken")
        throw new Error(`truong-trung-ten-cot: nhận trường «${name}» (${said.status})`);
    }
    expect((await admin.add("fields", field("Tầng hầm"))).status).toBe(201);
    expect((await admin.layer()).fields.map((f) => f.name)).toEqual(["Tầng hầm"]);
  });

  it("truong-trung-ten-cot: a field named «Hướng» before the rule still changes its choices; another field may not take the name", async () => {
    const { w, as } = await scene("truoc");
    const admin = await as("CA");
    await w.db.owner.query(
      `insert into company_fields (company_id, code, name, kind, options, position)
       values ($1, 'huong', 'Hướng', 'single_select', '["Hồ"]'::jsonb, 1)`,
      [w.A],
    );
    const kept = await admin.edit("fields", "huong", {
      name: "Hướng",
      options: ["Hồ", "Phố"],
      seenOptions: ["Hồ"],
    });
    if (kept.status !== 200)
      throw new Error(
        `truong-trung-ten-cot: không sửa được trường có từ trước (${kept.body.error})`,
      );
    expect(
      (
        await admin.edit("fields", "huong", {
          options: ["Hồ", "Phố", "Biển"],
          seenOptions: ["Hồ", "Phố"],
        })
      ).status,
    ).toBe(200);
    expect((await admin.layer()).fields).toMatchObject([
      { code: "huong", name: "Hướng", options: ["Hồ", "Phố", "Biển"] },
    ]);
    const made = await admin.add("fields", field("Ghi chú"));
    expect(await admin.edit("fields", made.body.id, { name: "hướng" })).toEqual({
      status: 400,
      body: { error: "name-taken" },
    });
  });
});

describe("truong-co-tu-truoc", () => {
  const HEADERS = ["Mã căn", "Tầng", "Hướng"];
  const ROWS = [["SA5-99.99", "9", "Đông"]];
  const PENDING = { "sa5-99.99": { pending: true } } as const;

  /** One file through the real import, as the list agent: where each column went, and the listing it made. */
  async function importFile(w: World, columns: Choices["columns"]) {
    const h = keepingAll(createImportsHandlers({ door: doorOf(w), withCompany }));
    const c = await cookie(w, "LA");
    const at = "http://127.0.0.1:3492/api/v1/imports";
    const file = {
      headers: HEADERS,
      rows: ROWS,
      choices: { ...NO_CHOICES, columns, units: PENDING },
    };
    const seen = await h.preview(send(`${at}/preview`, "POST", file, c));
    expect(seen.status).toBe(200);
    const m = (await seen.json()) as MarkedTable;
    const opened = await h.open(
      send(
        at,
        "POST",
        {
          ...file,
          fileName: "bang-hang.xlsx",
          sheetName: "Sheet1",
          expected: { ...m.counts, createCount: m.createCount },
        },
        c,
      ),
    );
    const { id, error } = (await opened.json()) as { id: string; error?: string };
    expect(opened.status, error).toBe(201);
    const batch = { ...file, batchNo: 0, rowOffset: 0, last: true };
    expect((await h.batch(send(`${at}/${id}/batches`, "POST", batch, c), id)).status).toBe(200);
    return { went: m.columns.map((x) => x.target), listing: listingIdOf(id, 0) };
  }

  const FILLED = {
    standard: {
      floor: "9",
      floor_source: "File",
      direction_faces: "Đông",
      direction_faces_source: "File",
      custom_fields: {},
    },
    own: {
      floor: null,
      floor_source: null,
      direction_faces: null,
      direction_faces_source: null,
      custom_fields: { tang: "9", huong: "Đông" },
    },
  };
  /** A company whose fields took the two names before the rule, one listing holding a value in each. */
  async function before(suffix: string) {
    const { w, as } = await scene(suffix);
    for (const s of catalogLoadStatements(sampleCatalog()))
      await w.db.owner.query(s.text, s.values);
    await w.db.owner.query(
      `insert into company_fields (company_id, code, name, kind, options, position)
       values ($1, 'tang', 'Tầng', 'text', '[]'::jsonb, 1),
              ($1, 'huong', 'Hướng', 'single_select', '["Đông", "Hồ"]'::jsonb, 2)`,
      [w.A],
    );
    const old = await offer(w, sampleCatalog().units[0]!.upi);
    await w.db.owner.query("update listings set custom_fields = $2::jsonb where id = $1", [
      old,
      JSON.stringify({ tang: "lửng", huong: "Hồ" }),
    ]);
    const held = async (id: string) =>
      (
        await w.db.owner.query(
          `select floor, floor_source, direction_faces, direction_faces_source, custom_fields
             from listings where id = $1`,
          [id],
        )
      ).rows[0];
    return { w, as, old, held };
  }

  it("truong-co-tu-truoc: fields named «Tầng» and «Hướng» before the rule keep their name and values, their choices change, and a column of a file with that name fills the standard column", async () => {
    const { w, as, old, held } = await before("co_truoc");
    const was = await held(old);
    const admin = await as("CA");
    const options = ["Đông", "Hồ", "Phố"];
    expect(
      (await admin.edit("fields", "huong", { name: "Hướng", options, seenOptions: ["Đông", "Hồ"] }))
        .status,
    ).toBe(200);
    expect((await admin.edit("fields", "tang", { name: "Tầng" })).status).toBe(200);
    expect((await admin.layer()).fields).toMatchObject([
      { code: "tang", name: "Tầng" },
      { code: "huong", name: "Hướng", options },
    ]);
    // The answer written before: as before this row, a header that is a standard column's name fills that column.
    const file = await importFile(w, {});
    expect(file.went.slice(1), "truong-co-tu-truoc: cột cùng tên vào đâu").toEqual([
      { standard: "Unit.floor" },
      { standard: "Unit.directionFaces" },
    ]);
    expect(await held(file.listing)).toEqual(FILLED.standard);
    expect(await held(old), "truong-co-tu-truoc: dữ liệu cũ").toEqual(was);
  });

  it("truong-co-tu-truoc: the person sends such a column to the old field, and the next file with the same headers goes there by itself", async () => {
    const { w, old, held } = await before("chon_cu");
    const was = await held(old);
    const toOwn = [{ custom: "tang" }, { custom: "huong" }] as const;
    const asked: Choices["columns"] = { 1: { target: toOwn[0] }, 2: { target: toOwn[1] } };
    for (const columns of [asked, {}]) {
      const file = await importFile(w, columns);
      expect(file.went.slice(1)).toEqual(toOwn);
      expect(await held(file.listing)).toEqual(FILLED.own);
      // The unit is free again for the next file.
      await w.db.owner.query("delete from listing_pending_units where listing_id = $1", [
        file.listing,
      ]);
    }
    expect(await held(old), "truong-co-tu-truoc: dữ liệu cũ").toEqual(was);
  });
});
