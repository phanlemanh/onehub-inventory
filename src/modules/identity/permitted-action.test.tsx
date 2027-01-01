// @vitest-environment jsdom
// Row 9e (bo-nut-theo-quyen), AC-2: the shared action button decides from the permission table.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ACTIONS, type Role } from "../../generated/ontology";
import {
  actionVisibility,
  allowedScope,
  OTHERS_RECORD,
  type ActionName,
  type Visibility,
} from "./permissions";
import { ROLES } from "./roles";
import { PermittedAction, SessionRoles } from "./ui";

afterEach(() => cleanup());

// Written before the code (evals.yaml E2): 4 roles × 22 rows (10 live after row 7d, 5 drafts of the listing board, 7
// drafts of row 9e) × 2 records = 176. Row 2c adds four live saved-view rows (K-22): 4 × 26 × 2 = 208.
// Row 7e adds five company-layer rows: 4 × 31 × 2 = 248. Row 19 adds two fee rows: 4 × 33 × 2 = 264.
// Row 11 adds four import rows: 4 × 37 × 2 = 296. Row 13 adds the two owner rows: 4 × 39 × 2 = 312. Row 15 adds four
// photo rows (addListingPhoto, updateListingPhoto, removeListingPhoto, viewInternalPhotos): 4 × 43 × 2 = 344. Row 16 adds
// the two share link rows (createShareLink, listShareLinks): 4 × 45 × 2 = 360. Row 19a adds viewPermissionTable and
// viewAdminLog: 4 × 47 × 2 = 376. Row 14a (ghi-cuoc-goi) adds recordOwnerCall: 376 → 384 = 4 × 48 × 2.
// Row 18a (khoa-nguoi-ban-giao) adds lockMember, unlockMember, handOverMember, undoHandover: 384 → 416 = 4 × 52 × 2,
// and listHandovers in its S3 (migration 039): 416 → 424 = 4 × 53 × 2. Row NT-G adds assignPendingUnitProject:
// 424 → 432 = 4 × 54 × 2. Row 18c (go-thanh-vien) adds removeMember: 432 → 440 = 4 × 55 × 2. Row 18d
// (nhan-can-va-doi-nguoi-giu) adds claimListing and changeListAgent: 440 → 456; row 20a adds recordWebVitals:
// 456 → 464 = 4 × 58 × 2. Row DT-11 adds linkPendingSubdivision and unlinkPendingSubdivision: 464 → 480 = 4 × 60 × 2.
// Row ZL-1 (noi-zalo-cua-san) adds viewMessagingChannel, connectMessagingChannel and
// disconnectMessagingChannel: 480 → 504 = 4 × 63 × 2. Row ZL-2 (hop-thu-doc-va-tra-loi) adds
// viewConversations, sendMessage, addInternalNote, changeConversationStatus and findOwnerOnZalo: 504 → 544 = 4 × 68 × 2.
// Row ZL-4 (so-co-zalo-va-ket-ban) adds sendFriendInvitation: 544 → 552 = 4 × 69 × 2.
// Row ZL-3 (hop-thu-giao-va-quyen) adds assignConversation, saveSenderAsContact and unlockConversation: 552 → 576 = 4 × 72 × 2.
// Row ZL-7 (the-can-va-anh-chu-gui) adds attachUnitCard and addPhotoFromConversation: 576 → 592 = 4 × 74 × 2.
// Row ZL-8a (ket-ban-va-nhan-tin-khach) adds setEntrySide: 592 → 600 = 4 × 75 × 2.
// Row ZL-6 (tra-loi-thanh-ket-qua-goi) adds readOwnerReply, recordOwnerReply and setReplyReading: 600 → 624 = 4 × 78 × 2.
// Row ZL-8 (gui-can-qua-zalo-cua-san) adds sendListings and listSentListings: 624 → 640 = 4 × 80 × 2.
const CELLS_WRITTEN_BEFORE = 640;
// The owner's choice O1 at the scope gate: own scope on someone else's record hides the button.
const OTHERS_WRITTEN_BEFORE: Visibility = "hide";

type VisibilityFn = (roles: readonly Role[], action: ActionName, mine: boolean) => Visibility;

/** The rule, read cell by cell from the generated table for one role. */
function expected(role: Role, action: ActionName, mine: boolean): Visibility {
  const cell = ACTIONS.find((a) => a.name === action)?.scope[role];
  if (cell === "company") return "show";
  if (cell === "own") return mine ? "show" : OTHERS_WRITTEN_BEFORE;
  return "hide";
}

function everyCell(fn: VisibilityFn): { count: number; failures: string[] } {
  const failures: string[] = [];
  let count = 0;
  for (const role of ROLES) {
    for (const { name } of ACTIONS) {
      for (const mine of [true, false]) {
        count += 1;
        if (fn([role], name, mine) !== expected(role, name, mine))
          failures.push(`nut-theo-bang-du-o: ${role} × ${name} × ${mine ? "mine" : "others"}`);
      }
    }
  }
  return { count, failures };
}

/** The records of someone else, for every role with an own cell. */
function othersRecords(fn: VisibilityFn): string[] {
  const failures: string[] = [];
  for (const role of ROLES) {
    for (const { name, scope } of ACTIONS) {
      if (scope[role] !== "own") continue;
      if (fn([role], name, false) !== OTHERS_WRITTEN_BEFORE)
        failures.push(`dong-nguoi-khac: ${role} × ${name}`);
      if (fn([role], name, true) !== "show")
        failures.push(`dong-nguoi-khac: ${role} × ${name} × mine`);
    }
  }
  return failures;
}

/** Break of `dong-nguoi-khac`: own scope treated as company scope. */
const ownAsCompany: VisibilityFn = (roles, action) =>
  allowedScope(roles, action) === null ? "hide" : "show";

const COMBOS: Role[][] = Array.from({ length: 15 }, (_, i) =>
  ROLES.filter((_, b) => (i + 1) & (1 << b)),
);

describe("nut-theo-bang-du-o", () => {
  it("every role × every row of the table × own and someone else's record", () => {
    const r = everyCell(actionVisibility);
    console.info(`nut-theo-bang-du-o: ${r.count} cells (4 × ${ACTIONS.length} × 2)`);
    expect(r.failures).toEqual([]);
    expect(r.count).toBe(4 * ACTIONS.length * 2);
    expect(r.count).toBe(CELLS_WRITTEN_BEFORE);
  });

  it("PermittedAction renders its button exactly where the rule shows it", () => {
    let rendered = 0;
    for (const role of ROLES) {
      for (const { name } of ACTIONS) {
        for (const mine of [true, false]) {
          const { unmount } = render(
            <SessionRoles roles={[role]}>
              <PermittedAction action={name} mine={mine}>
                <button type="button">nút</button>
              </PermittedAction>
            </SessionRoles>,
          );
          const shown = screen.queryByRole("button") !== null;
          expect(shown, `${role} × ${name} × ${mine}`).toBe(expected(role, name, mine) === "show");
          if (shown) rendered += 1;
          unmount();
        }
      }
    }
    expect(rendered).toBeGreaterThan(0);
  });

  it("outside the frame there are no roles, so no button", () => {
    render(
      <PermittedAction action="readCompany">
        <button type="button">nút</button>
      </PermittedAction>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("nhieu-vai-cong-quyen", () => {
  it("a person with several roles gets the widest scope of them: 15 sets × every row × 2", () => {
    for (const roles of COMBOS) {
      for (const { name } of ACTIONS) {
        for (const mine of [true, false]) {
          const each = roles.map((r) => expected(r, name, mine));
          const want: Visibility = each.includes("show") ? "show" : "hide";
          expect(actionVisibility(roles, name, mine), `${roles.join("+")} × ${name}`).toBe(want);
        }
      }
    }
  });
});

describe("dong-nguoi-khac", () => {
  it("own scope on someone else's record follows the owner's choice (O1: hidden)", () => {
    expect(OTHERS_RECORD).toBe(OTHERS_WRITTEN_BEFORE);
    expect(othersRecords(actionVisibility)).toEqual([]);
    expect(actionVisibility(["ListAgent"], "removeListing", false)).toBe("hide");
    expect(actionVisibility(["TeamLead"], "removeListing", false)).toBe("show");
    expect(actionVisibility(["ListAgent", "TeamLead"], "removeListing", false)).toBe("show");
  });

  it("break: own scope treated as company scope names the first cell", () => {
    expect(othersRecords(ownAsCompany)).toContain("dong-nguoi-khac: ListAgent × removeListing");
  });
});
