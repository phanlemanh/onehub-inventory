// Row 13a (lien-he-tren-luoi, E10): the business model of the company's contacts. The five contact actions are live with
// their api and db doors and the cells of row 9e's draft (Hỏi-6); row 18b turned erasing personal data live too;
// Contact carries the fields of the Contacts screen; ContactPhoneReveal is a concept of the model, owned by contacts.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// The repo's own YAML reader (tools/repo_ontology.py), as tests/so-chu-nha-mo-hinh.test.ts does: no new dependency.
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
  status: string;
  scope: Record<string, string>;
  doors?: { api?: string[]; db?: string[] };
};
type Entity = { properties: Record<string, { reso?: string; values?: string[]; pii?: boolean }> };

const actions = () => (parse("ontology/actions.yaml") as { actions: Action[] }).actions;
const action = (name: string) => actions().find((a) => a.name === name)!;

describe("lien-he-mo-hinh", () => {
  it("the five contact actions are live with api and db doors; row 18b turned erasing personal data live", () => {
    for (const name of [
      "viewContacts",
      "createContact",
      "updateContact",
      "removeContact",
      "mergeContacts",
    ]) {
      const a = action(name);
      expect(a.status, name).toBe("live");
      expect(a.doors?.api?.length, name).toBeGreaterThan(0);
      expect(a.doors?.db?.length, name).toBeGreaterThan(0);
    }
    expect(action("eraseContactPersonalData").status).toBe("live");
    expect(action("viewContacts").scope).toEqual({
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
    });
    expect(action("mergeContacts").scope).toEqual({ TeamLead: "company" });
  });

  it("the scope of the five contact actions is the cells of Hỏi-6 (row 9e), written in advance", () => {
    const HOI_6: Record<string, Record<string, string>> = {
      viewContacts: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
      createContact: { ListAgent: "company", BuyerAgent: "company", TeamLead: "company" },
      updateContact: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
      removeContact: { ListAgent: "own", BuyerAgent: "own", TeamLead: "company" },
      mergeContacts: { TeamLead: "company" },
    };
    expect(Object.fromEntries(Object.keys(HOI_6).map((n) => [n, action(n).scope]))).toEqual(HOI_6);
  });

  it("the design ledgers: the Contacts screen is built, and structure.yaml has the six rows Contact × view, create, edit, remove, merge, erase", () => {
    const screens = parse("design/screens.yaml") as { screens: { id: string; status: string }[] };
    expect(screens.screens.find((x) => x.id === "contacts")?.status).toBe("built");
    const rows = (
      parse("design/structure.yaml") as {
        rows: { entity: string; task: string; actions: string[]; screen?: string }[];
      }
    ).rows.filter((r) => r.entity === "Contact");
    expect(rows.map((r) => `${r.task} ${r.actions.join(",")} ${r.screen}`)).toEqual([
      "view viewContacts contacts",
      "create createContact contacts",
      "edit updateContact contacts",
      "remove removeContact contacts",
      "merge mergeContacts contacts",
      "eraseContactPersonalData eraseContactPersonalData contacts",
    ]);
  });

  it("no door reads a contact's numbers: phones and phone_key are not columns of viewContacts", () => {
    const db = action("viewContacts").doors?.db ?? [];
    expect(db.some((d) => /\((phones|phone_key)\)/.test(d))).toBe(false);
    expect(db).toContain("table contacts select (phone_tail)");
    expect(action("updateContact").doors?.db).toContain("function app.contact_phones(uuid)");
  });

  it("Contact has the fields of the Contacts screen, with the six lead sources", () => {
    const p = (parse("ontology/entities/Contact.yaml") as Entity).properties;
    for (const name of [
      "phoneTail",
      "version",
      "removedAt",
      "removedBy",
      "mergedInto",
      "email",
      "leadSource",
      "notes",
    ])
      expect(p[name], name).toBeDefined();
    expect(p.email!.reso).toBe("Email");
    expect(p.email!.pii).toBe(true);
    expect(p.notes!.reso).toBe("Notes");
    expect(p.leadSource!.reso).toBe("LeadSource");
    expect(p.leadSource!.values).toEqual([
      "Referral",
      "SocialZalo",
      "SocialFacebook",
      "Portal",
      "Canvass",
      "Other",
    ]);
    expect(p.ownerMemberKey!.reso).toBe("OwnerMemberKey");
  });

  it("ContactPhoneReveal is a concept of the model, owned by the contacts module", () => {
    const e = parse("ontology/entities/ContactPhoneReveal.yaml") as Entity;
    expect(Object.keys(e.properties)).toEqual([
      "id",
      "companyId",
      "contactId",
      "userId",
      "revealedAt",
    ]);
    const modules = parse("architecture/modules.yaml") as {
      modules: { name: string; owns: string[] }[];
    };
    expect(modules.modules.find((m) => m.name === "contacts")?.owns).toContain(
      "ContactPhoneReveal",
    );
  });
});
