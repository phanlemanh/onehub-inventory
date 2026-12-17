// Row 18e (xoa-du-lieu-khong-sot, E7): the business model after the row. The mark of a removed contact due for erasure
// is a date only, never shown and not personal data; the erase action names the two privileged functions of migration
// 049 and no longer 045's; the rule that sets the mark points at migration 049.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
// The repo's own YAML reader (tools/repo_ontology.py), as tests/sua-go-xoa-du-lieu-mo-hinh.test.ts does.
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

type Action = { name: string; doors?: { api?: string[]; db?: string[] } };
type Entity = {
  properties: Record<string, { type: string; pii?: boolean; display?: string }>;
  rules?: { id: string; implemented_in?: string }[];
};

const action = (name: string): Action =>
  (parse("ontology/actions.yaml") as { actions: Action[] }).actions.find((a) => a.name === name)!;
const entity = (name: string): Entity => parse(`ontology/entities/${name}.yaml`) as Entity;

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
