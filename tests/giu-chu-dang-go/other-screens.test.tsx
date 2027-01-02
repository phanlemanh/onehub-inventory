// @vitest-environment jsdom
// Record giu-chu-khi-ho-so-dung-lai (row NQ-E), AC-9 on the two screens that share the table with Inventory: Contacts and
// Sent say nothing of a row that is gone. The frame «record-gone» is Inventory's alone (page.test.tsx has its cases); here
// a record whose row left closes, an old link opens none, and a list that could not be read says so — as before the row.
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn(), dismiss: vi.fn() }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/x",
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

import { toast } from "sonner";

import { RECORD_PARAM } from "@/components/candidate/record-panel";
import type { ContactRow } from "@/modules/contacts/contacts";
import type { ContactsDoor } from "@/modules/contacts/ui/contacts-door";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { ContactsGrid } from "@/modules/contacts/ui/contacts-grid";
import { SessionRoles } from "@/modules/identity/ui";
import { SentUnits } from "@/modules/messaging/ui/sent/sent-units";

import { CONTACTS_WORDS } from "../../src/app/(app)/contacts/contacts-words";
import { desktopBrowser } from "../support/bang-hang-du-cot";

const AT = "2026-12-20T03:00:00Z";
const nameOf = (id: string) => `[Tên] ${id}`;
const contactRow = (id: string): ContactRow => ({
  ...{ id, fullName: nameOf(id), contactTypes: ["Seller"], phoneTail: "001", phoneCount: 1 },
  ...{ ownerOf: [], createdBy: "[Tên] A", ownerMember: "[Tên] A", mine: true },
  ...{ createdAt: AT, version: 1, canEdit: true, canReveal: true, leadSource: "Referral" },
  ...{ ownerMemberId: "m", email: "", notes: "" },
});
/** The contacts the door holds: Contacts keeps its list itself, and a row leaves it by the person's own removal. */
let held: string[] = [];
/** What each screen draws of the rows it read; null when they could not be read. */
const SCREENS: Record<string, (ids: readonly string[] | null) => React.ReactElement> = {
  Contacts: (ids) => {
    held = [...(ids ?? [])];
    const remove = async (id: string) => {
      held = held.filter((one) => one !== id);
      return { kind: "removed" };
    };
    const door = {
      rows: () => held.map(contactRow),
      lookup: async () => ({ kind: "none" }),
      remove,
    };
    const name = { title: CONTACTS_WORDS.contact, pageTitle: CONTACTS_WORDS.contact };
    return (
      // The page draws another screen for a list it could not read, by its key.
      <SessionRoles key={ids ? "ready" : "unreadable"} roles={["ListAgent"]}>
        <ContactsGrid
          door={door as unknown as ContactsDoor}
          words={CONTACTS_WORDS}
          state={ids ? "ready" : "error"}
          {...name}
        />
      </SessionRoles>
    );
  },
  Sent: (ids) => (
    <SentUnits
      read={async () => null}
      rows={
        ids?.map((id) => ({
          ...{ entryId: id, conversationId: id, contactId: id, buyer: nameOf(id) },
          ...{ sentAt: AT, sender: "[Tên] A", units: 1, outcome: "delivered" as const },
        })) ?? null
      }
    />
  ),
};

/** How the open record's row leaves each screen, and the one sentence said for it, if any. */
type Read = (ids: readonly string[] | null) => Promise<void>;
const LEAVES: Record<string, (read: Read) => Promise<string[]>> = {
  Contacts: async () => {
    const press = async (el: Element | null | undefined) => {
      expect(el, "nothing to press").toBeTruthy();
      await act(async () => void fireEvent.click(el!));
      await settle();
    };
    await press(slot("record-panel-header")?.querySelector("[aria-haspopup=menu]"));
    await press(
      [...document.querySelectorAll('[role="menuitem"]')].find(
        (el) => el.textContent === CONTACTS_WORDS.remove,
      ),
    );
    await press([...slot("confirm-change")!.querySelectorAll("button")].pop());
    return [CONTACTS_COPY.removed(nameOf("a"))];
  },
  Sent: async (read) => {
    await read(["b"]);
    return [];
  },
};

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const drawn = () =>
  [...document.querySelectorAll<HTMLElement>("tr[data-row-id]")].map((tr) => tr.dataset.rowId);
const shown = () => slot("record-panel")?.dataset.recordId ?? null;
const settle = () => act(() => new Promise<void>((ok) => setTimeout(ok, 200)));
const onlySaid = (words: string[] = []) => {
  expect(slot("record-gone"), "the frame of Inventory on another screen").toBeNull();
  const said = [toast, toast.success, toast.error].flatMap((t) => vi.mocked(t).mock.calls);
  expect(
    said.map(([first]) => first),
    "what the corner says",
  ).toEqual(words);
};

beforeAll(desktopBrowser);
beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe.each(Object.entries(SCREENS))("gone on %s", (name, screen) => {
  const openAt = async (record: string) => {
    window.history.replaceState(null, "", `/x?${RECORD_PARAM}=${record}`);
    const page = render(screen(["a", "b"]));
    await waitFor(() => expect(drawn(), "control: the rows are drawn").toEqual(["a", "b"]));
    return async (ids: readonly string[] | null) => {
      await act(async () => page.rerender(screen(ids)));
      await settle();
    };
  };

  it("the open record's row left: the record closes as before, no frame", async () => {
    const read = await openAt("a");
    await waitFor(() => expect(shown(), "control: the record is open").toBe("a"));
    const words = await LEAVES[name]!(read);
    await waitFor(() => expect(drawn(), "control: the row left").toEqual(["b"]));
    expect(shown()).toBeNull();
    onlySaid(words);
  });

  it("an old link: no record, nothing said, and the list as it is", async () => {
    await openAt("z");
    await settle();
    expect(shown()).toBeNull();
    expect(drawn()).toEqual(["a", "b"]);
    onlySaid();
  });

  it("a reading that failed: the region says so, and no row is told to be gone", async () => {
    const read = await openAt("a");
    await waitFor(() => expect(shown(), "control: the record is open").toBe("a"));
    await read(null);
    expect(slot("data-region")!.querySelector('[data-kind="error"]')).not.toBeNull();
    expect(shown()).toBeNull();
    onlySaid();
  });
});
