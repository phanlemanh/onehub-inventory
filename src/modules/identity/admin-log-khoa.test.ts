// Row 18a (_acceptance/khoa-nguoi-ban-giao, AC-9): the sentence of the four new kinds of line of the admin log, written
// out before the code, and the filter that keeps them. Words come from ontology/labels.yaml through LABELS (src/ never
// spells a label, tests/language.test.ts), so the sentences are written with the concept codes; the names are the ones
// the company gave, a person who left keeps theirs.
import { describe, expect, it } from "vitest";

import { LABELS, type ConceptCode } from "../../generated/labels";

import { FILTER_KINDS, logSentence, type AdminLogEntry } from "./admin-log";

const w = (code: ConceptCode): string => LABELS[code].pref;

const CA = "00000000-0000-4000-8000-000000000001";
const LEFT = "00000000-0000-4000-8000-000000000002";
const B = "00000000-0000-4000-8000-000000000003";
const C = "00000000-0000-4000-8000-000000000004";
const NAMES = new Map([
  [CA, "[Tên] Quản trị"],
  [LEFT, "[Tên] Đã nghỉ"],
  [B, "[Tên] B"],
  [C, "[Tên] C"],
]);

const line = (over: Partial<AdminLogEntry>): AdminLogEntry => ({
  id: 1,
  at: "2026-12-13T09:00:00.000Z",
  actor: CA,
  actorRoles: ["CompanyAdmin"],
  kind: "member-locked",
  subjectUser: LEFT,
  rolesBefore: null,
  rolesAfter: null,
  part: null,
  change: null,
  item: null,
  revealFrom: null,
  unitCode: null,
  ...over,
});

describe("nhật ký — khoá và bàn giao", () => {
  it("each new kind of line reads as the sentence written before the code", () => {
    const cases: [Partial<AdminLogEntry>, string][] = [
      [{ kind: "member-locked" }, `${w("LockMember")} [Tên] Đã nghỉ`],
      [{ kind: "member-unlocked" }, `${w("UnlockMember")} [Tên] Đã nghỉ`],
      [
        { kind: "handover", listingsTo: B, contactsTo: C, listingsCount: 3, contactsCount: 4 },
        `${w("HandOverMember")} [Tên] Đã nghỉ · ${w("ListingsReceiver")} [Tên] B (3) · ${w("ContactsReceiver")} [Tên] C (4)`,
      ],
      // Nothing of one kind moved: that receiver is left out.
      [
        { kind: "handover", listingsTo: null, contactsTo: C, listingsCount: 0, contactsCount: 2 },
        `${w("HandOverMember")} [Tên] Đã nghỉ · ${w("ContactsReceiver")} [Tên] C (2)`,
      ],
      [
        { kind: "handover-undone", listingsCount: 2, contactsCount: 4 },
        `${w("UndoHandover")} [Tên] Đã nghỉ · ${w("Unit")} 2 · ${w("Contact")} 4`,
      ],
    ];
    for (const [over, want] of cases) expect(logSentence(line(over), NAMES)).toBe(want);
  });

  it("the roles filter and all keep the four new kinds; the config and phone-reveal filters do not", () => {
    const fresh = ["member-locked", "member-unlocked", "handover", "handover-undone"] as const;
    for (const k of fresh) {
      expect(FILTER_KINDS.all).toContain(k);
      expect(FILTER_KINDS.roles).toContain(k);
      expect(FILTER_KINDS.config).not.toContain(k);
      expect(FILTER_KINDS["phone-reveal"]).not.toContain(k);
    }
  });
});
