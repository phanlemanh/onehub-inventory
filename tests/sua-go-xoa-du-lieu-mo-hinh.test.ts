// Row 18b (sua-go-xoa-du-lieu, E4, E9, E13): the business model after the row. Erasing a contact's personal data and
// removing a listing are live, each with one api door and one db door (a privileged function of migration 044); no cell
// of the three entities still points at row 18b; the erased state has its own label.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// The repo's own YAML reader (tools/repo_ontology.py), as tests/lien-he-mo-hinh.test.ts does: no new dependency.
const parse = (rel: string): unknown =>
  JSON.parse(
    execFileSync(
      "python3",
      [
        "-c",
        "import json,sys;from pathlib import Path;sys.path.insert(0,sys.argv[2]+'/tools');from repo_ontology import load_yaml_file;print(json.dumps(load_yaml_file(Path(sys.argv[1]))))",
        join(ROOT, rel),
        ROOT,
      ],
      { encoding: "utf8" },
    ),
  );

type Action = {
  name: string;
  status?: string;
  scope: Record<string, string>;
  doors?: { api?: string[]; db?: string[] };
};
type Cell = { co?: string; hang?: string };
type Entity = {
  properties: Record<string, { type: string; pii?: boolean; display?: string }>;
  rules?: { id: string; implemented_in?: string }[];
  vong_doi?: Record<string, unknown> & { go?: Cell; sua?: Cell; rieng?: Record<string, Cell> };
};

const action = (name: string): Action =>
  (parse("ontology/actions.yaml") as { actions: Action[] }).actions.find((a) => a.name === name)!;
const entity = (name: string): Entity => parse(`ontology/entities/${name}.yaml`) as Entity;

describe("sua-go-xoa-du-lieu-mo-hinh", () => {
  it("eraseContactPersonalData is live with its api door and two db doors, team lead only", () => {
    const a = action("eraseContactPersonalData");
    expect(a.status ?? "live").toBe("live");
    expect(a.scope).toEqual({ TeamLead: "company" });
    // Hỏi-10 and Hỏi-12: the removed contact is reached by its whole number, an id only. Row 18e (migration 049): every
    // removed contact of a number, not the newest alone (045's function is gone), and the same-number mark before an erase.
    expect(a.doors).toEqual({
      api: ["POST /api/v1/contacts/[id]/erase"],
      db: [
        "function app.erase_contact(uuid, integer, date)",
        "function app.removed_contacts_for_phone(text)",
        "function app.mark_same_number_for_erase(uuid, text, date)",
      ],
    });
  });

  it("removeListing is live with its two doors, own unit or the whole company", () => {
    const a = action("removeListing");
    expect(a.status ?? "live").toBe("live");
    expect(a.scope).toEqual({ ListAgent: "own", TeamLead: "company" });
    expect(a.doors).toEqual({
      api: ["DELETE /api/v1/listings/[id]"],
      db: ["function app.remove_listing(uuid, integer)"],
    });
  });

  // Sweep of `expected` (15/12, A15): the life-cycle cell itself, not only the absence of a row number, and one case per
  // action so each grading command reads its own cell.
  it("eraseContactPersonalData is the live cell of Contact's life cycle", () => {
    expect(entity("Contact").vong_doi?.rieng?.xoa_du_lieu_ca_nhan).toEqual({
      co: "eraseContactPersonalData",
    });
  });

  it("removeListing is the live remove cell of Listing's life cycle", () => {
    expect(entity("Listing").vong_doi?.go).toEqual({ co: "removeListing" });
  });

  it("the two screens declare the five states of the row", () => {
    const states = (screen: string) =>
      (parse(`design/screens/${screen}.yaml`) as { states: string[] }).states;
    expect(states("contacts")).toEqual(
      expect.arrayContaining(["erase-confirm", "erase-date-error"]),
    );
    expect(states("inventory")).toEqual(
      expect.arrayContaining(["xoa-can-confirm", "chu-nha-da-xoa", "sua-chu-nha"]),
    );
  });

  it("no cell of Contact, Listing or ListingOwner still points at row 18b", () => {
    for (const name of ["Contact", "Listing", "ListingOwner"]) {
      const text = readFileSync(join(ROOT, "ontology/entities", `${name}.yaml`), "utf8");
      expect(text, name).not.toContain('hang: "18b"');
    }
  });

  it("the erase trace and the removal mark are properties, none of them personal data", () => {
    const contact = entity("Contact").properties;
    expect(contact.erasedAt).toMatchObject({ type: "datetime" });
    expect(contact.erasedBy).toMatchObject({ type: "uuid" });
    expect(contact.eraseRequestedOn).toMatchObject({ type: "date" });
    const listing = entity("Listing").properties;
    expect(listing.removedAt).toMatchObject({ type: "datetime" });
    expect(listing.removedBy).toMatchObject({ type: "uuid" });
    for (const p of [
      contact.erasedAt,
      contact.erasedBy,
      contact.eraseRequestedOn,
      listing.removedAt,
    ]) {
      expect(p?.pii).toBeFalsy();
    }
  });

  it("the erased state reads the label the owner chose (Hỏi-13)", () => {
    expect(label("ErasedOnRequest" as Parameters<typeof label>[0])).toBe("Xoá theo yêu cầu");
  });
});

// Row 18e (xoa-du-lieu-khong-sot, E7): the mark of a removed contact due for erasure is a date only, never shown, and the
// rule that sets it points at migration 049. Kept here until tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts is in the zone.
describe("xoa-du-lieu-khong-sot-mo-hinh", () => {
  it("eraseDueOn: Contact.yaml has eraseDueOn of type date, display none, not personal data", () => {
    const p = entity("Contact").properties.eraseDueOn;
    expect(p).toMatchObject({ type: "date", display: "none" });
    expect(p?.pii ?? false).toBe(false);
  });
  it("eraseDueOn: the erase action names the two 049 functions and no longer the 045 one", () => {
    const db = action("eraseContactPersonalData").doors?.db ?? [];
    expect(db).toContain("function app.removed_contacts_for_phone(text)");
    expect(db).toContain("function app.mark_same_number_for_erase(uuid, text, date)");
    expect(db.join(" ")).not.toContain("removed_contact_for_phone(");
  });
  it("eraseDueOn: the rule erase-marks-same-number points at migration 049", () => {
    const rule = entity("Contact").rules?.find((r) => r.id === "erase-marks-same-number");
    expect(rule?.implemented_in).toBe("db/migrations/049_xoa_du_lieu_khong_sot.sql");
  });
});
