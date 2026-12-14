// Row 18b (sua-go-xoa-du-lieu, E4, E9, E13): the business model after the row. Erasing a contact's personal data and
// removing a listing are live, each with one api door and one db door (a privileged function of migration 040); no cell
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
type Entity = { properties: Record<string, { type: string; pii?: boolean }> };

const action = (name: string): Action =>
  (parse("ontology/actions.yaml") as { actions: Action[] }).actions.find((a) => a.name === name)!;
const entity = (name: string): Entity => parse(`ontology/entities/${name}.yaml`) as Entity;

describe("sua-go-xoa-du-lieu-mo-hinh", () => {
  it("eraseContactPersonalData is live with its api door and two db doors, team lead only", () => {
    const a = action("eraseContactPersonalData");
    expect(a.status ?? "live").toBe("live");
    expect(a.scope).toEqual({ TeamLead: "company" });
    // Hỏi-10 and Hỏi-12 (migration 041): the removed contact is reached by its whole number, an id only.
    expect(a.doors).toEqual({
      api: ["POST /api/v1/contacts/[id]/erase"],
      db: [
        "function app.erase_contact(uuid, integer, date)",
        "function app.removed_contact_for_phone(text)",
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
