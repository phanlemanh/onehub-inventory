"use client";
// The real import screen of row NT-P (nap-tep-chon-tep-ro) on a /proto page: its browser test (E3) and its picture check
// (E4) open it here, with the API answered by the test. Development only, like every /proto page. Nobody is signed in on
// it, so it stands for a list agent: without a role «Áp» and «Hoàn tác» are not drawn (row nap-tep-khoa-khi-dang-ghi, E10).
import { SessionRoles } from "@/modules/identity/ui";
import { ImportWizard } from "@/modules/imports/ui";

const LIST_AGENT = ["ListAgent"] as const;

export function NapTepChonTepRoShowcase() {
  return (
    <SessionRoles roles={LIST_AGENT}>
      <ImportWizard />
    </SessionRoles>
  );
}
