// Row 18c (_acceptance/go-thanh-vien, AC-7): the sentence of the admin log's line for a removed member, written out
// before the code, and the filter that keeps it. Words come from ontology/labels.yaml through LABELS (src/ never spells
// a label), so the sentence is written with the concept code; the removed person keeps the name the company gave them.
import { describe, expect, it } from "vitest";

import { LABELS } from "../../generated/labels";

import { FILTER_KINDS, logView, type AdminLogEntry } from "./admin-log";

const CA = "00000000-0000-4000-8000-000000000001";
const LEFT = "00000000-0000-4000-8000-000000000002";
const NAMES = new Map([
  [CA, "[Tên] Quản trị"],
  [LEFT, "[Tên] Đã nghỉ"],
]);

const line: AdminLogEntry = {
  id: 1,
  at: "2026-12-18T09:00:00.000Z",
  actor: CA,
  actorRoles: ["CompanyAdmin"],
  kind: "member-removed",
  subjectUser: LEFT,
  rolesBefore: null,
  rolesAfter: null,
  part: null,
  change: null,
  item: null,
  revealFrom: null,
  unitCode: null,
};

describe("nhật ký — gỡ khỏi sàn", () => {
  it("a removal reads as the label of RemoveMember and the removed person's name, never the kind's code", () => {
    const view = logView(line, NAMES);
    expect(view.sentence).toBe(`${LABELS.RemoveMember.pref} [Tên] Đã nghỉ`);
    expect(view.sentence).not.toContain("member-removed");
    expect(view.actorName).toBe("[Tên] Quản trị");
    expect(view.actorRoles).toBe(LABELS.CompanyAdmin.pref);
  });

  it("the roles filter and all keep removals; the config and phone-reveal filters do not", () => {
    expect(FILTER_KINDS.all).toContain("member-removed");
    expect(FILTER_KINDS.roles).toContain("member-removed");
    expect(FILTER_KINDS.config).not.toContain("member-removed");
    expect(FILTER_KINDS["phone-reveal"]).not.toContain("member-removed");
  });
});
