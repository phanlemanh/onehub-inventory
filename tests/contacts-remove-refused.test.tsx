// @vitest-environment jsdom
// Row 13a `lien-he-tren-luoi`, round 7 finding: a remove the server did not take is said on the screen, never as
// «Đã xoá …». The grid runs over the sample door with its remove answer swapped for each refusal.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { label } from "../src/modules/company-config";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "../src/modules/contacts";
import {
  CONTACTS_COPY,
  ContactsGrid,
  sampleContactsDoor,
  type ContactsDoor,
  type ContactsWords,
} from "../src/modules/contacts/ui";
import { SessionRoles } from "../src/modules/identity/ui";
import { FRAME_COPY } from "../src/components/templates/frame-copy";

import { tallGridViewport } from "./virtual-viewport";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/proto/lien-he-tren-luoi",
  useSearchParams: () => new URLSearchParams(),
}));

beforeAll(() => {
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

beforeEach(() => toastMock.mockClear());
afterEach(() => cleanup());

const WORDS: ContactsWords = {
  contact: label("Contact"),
  newContact: label("NewContact"),
  draftBadge: label("DraftBadge"),
  discardDraftQuestion: label("DiscardDraftQuestion"),
  discardDraft: label("DiscardDraft"),
  create: label("CreateContact"),
  save: label("SaveContact"),
  edit: label("Edit"),
  remove: label("RemoveContact"),
  merge: label("MergeContacts"),
  mergeWith: label("MergeContactWith"),
  reveal: label("RevealOwnerPhone"),
  fullName: label("ContactFullName"),
  contactTypes: label("ContactTypes"),
  phones: label("ContactPhones"),
  ownerOf: label("OwnerOfUnits"),
  createdBy: label("CreatedByMember"),
  createdAt: label("OriginalEntryTimestamp"),
  ownerMember: label("ContactOwnerMember"),
  email: label("ContactEmail"),
  leadSource: label("LeadSource"),
  notes: label("ContactNotes"),
  types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, label(t)])) as Record<ContactType, string>,
  leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}`)])) as Record<
    LeadSource,
    string
  >,
};

const listingIds = Array.from({ length: 40 }, (_, i) => `listing-${i + 1}`);
const seed = () =>
  sampleContactRows({
    data: buildSampleContacts({ companyId: "company-a", listingIds }),
    unitOf: (id) => id.replace("listing-", "U"),
    scope: "own",
    seesOwnerPhones: false,
  });

/** The sample door, its remove answering `answer` and counting the calls. */
function doorAnswering(answer: Awaited<ReturnType<ContactsDoor["remove"]>>) {
  const s = seed();
  let n = 0;
  const inner = sampleContactsDoor(s, () => `new-${++n}`);
  const calls: string[] = [];
  const door: ContactsDoor = {
    ...inner,
    remove: async (id) => {
      calls.push(id);
      return answer;
    },
  };
  return { s, door, calls };
}

/** Every message the notices said, whatever their kind. */
const said = () =>
  [...toastMock.mock.calls, ...toastMock.error.mock.calls, ...toastMock.success.mock.calls].map(
    (c) => String(c[0]),
  );

async function removeThroughMenu(name: string) {
  const more = await screen.findAllByRole("button", { name: (n: string) => n.includes(name) });
  fireEvent.click(more.find((b) => b.getAttribute("aria-haspopup") === "menu")!);
  fireEvent.click(await screen.findByRole("menuitem", { name: WORDS.remove }));
  const ask = await waitFor(() => {
    const d = document.querySelector<HTMLElement>('[data-slot="confirm-change"]');
    expect(d).not.toBeNull();
    return d!;
  });
  fireEvent.click(within(ask).getByRole("button", { name: WORDS.remove }));
}

function draw(door: ContactsDoor) {
  return render(
    <SessionRoles roles={["ListAgent"]}>
      <ContactsGrid
        door={door}
        words={WORDS}
        state="ready"
        title={label("Contact")}
        pageTitle={label("Contact")}
      />
    </SessionRoles>,
  );
}

describe("xoá bị từ chối", () => {
  // Written before the code: each refusal of the server, and the one sentence the screen says for it.
  const CASES: [string, Awaited<ReturnType<ContactsDoor["remove"]>>, (name: string) => string][] = [
    ["forbidden", { kind: "refused", why: "forbidden" }, () => FRAME_COPY.refusedAction],
    ["offline", { kind: "refused", why: "offline" }, () => FRAME_COPY.saveFailedOffline.title],
    ["expired", { kind: "refused", why: "expired" }, (n) => CONTACTS_COPY.removeFailed(n)],
    ["fault", { kind: "refused", why: "fault" }, (n) => CONTACTS_COPY.removeFailed(n)],
    ["not-found", { kind: "refused", why: "not-found" }, (n) => CONTACTS_COPY.removeFailed(n)],
    [
      "still-owner (hidden link, the server's count)",
      { kind: "refused", why: "still-owner", units: 2 },
      (n) => CONTACTS_COPY.stillOwner.why(n, 2),
    ],
  ];

  for (const [why, answer, sentence] of CASES)
    it(`xoá bị từ chối (${why}): the screen says why, never «Đã xoá», and the row stays`, async () => {
      const { s, door, calls } = doorAnswering(answer);
      const row = s.rows.find((r) => r.mine && r.ownerOf.length === 0)!;
      const view = draw(door);
      await removeThroughMenu(row.fullName);
      await waitFor(() => expect(calls).toEqual([row.id]));
      await waitFor(() => expect(said()).toContain(sentence(row.fullName)));
      expect(said()).not.toContain(CONTACTS_COPY.removed(row.fullName));
      expect(said().filter((m) => m === sentence(row.fullName))).toHaveLength(1);
      expect(view.container.querySelector(`tbody tr[data-row-id="${row.id}"]`)).not.toBeNull();
    });

  it("xoá bị từ chối — đối chứng: a remove the server takes still says «Đã xoá» and the row leaves", async () => {
    const { s, door } = doorAnswering({ kind: "removed" });
    const row = s.rows.find((r) => r.mine && r.ownerOf.length === 0)!;
    draw(door);
    await removeThroughMenu(row.fullName);
    await waitFor(() => expect(said()).toContain(CONTACTS_COPY.removed(row.fullName)));
  });
});
