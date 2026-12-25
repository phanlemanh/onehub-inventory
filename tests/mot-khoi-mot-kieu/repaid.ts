// The five debts the owner approved at row NQ-B's scope gate (24/12/2026), as they stood in declared.ts until row NQ-C
// repaid them. Samples only: the guards put them back to be seen going red; no check reads this list as an exception.
import type { Debt } from "./declared";

export const REPAID: readonly Debt[] = [
  {
    check: "head",
    file: "src/app/(app)/settings/members/members-screen.tsx",
    what: "32",
    row: "NQ-C",
  },
  {
    check: "head",
    file: "src/modules/company-config/ui/fee-part.tsx",
    what: "32",
    row: "NQ-C",
  },
  {
    check: "dates",
    file: "src/modules/identity/admin-log.ts",
    what: 'iso.slice(0, 10).split("-").reverse().join("/")',
    row: "NQ-C",
  },
  {
    check: "dates",
    file: "src/modules/contacts/ui/contacts-copy.ts",
    what: "` với yêu cầu xoá ngày ${since.slice(8, 10)}/${since.slice(5, 7)}`",
    row: "NQ-C",
  },
  {
    check: "dates",
    file: "src/modules/imports/ui/import-wizard.tsx",
    what: "r.createdAt.slice(0, 10)",
    row: "NQ-C",
  },
];
