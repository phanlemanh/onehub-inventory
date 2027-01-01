// @vitest-environment jsdom
// Row 13 (so-chu-nha), the owner part without a server: the door is a fake, so these cases pin what the part owns —
// who draws nothing and asks nothing, the read error and its retry, what «Lưu» sends or refuses to send, and that
// «Hoàn tác» removes the owner just recorded. The same part on the sample page is tests/e2e/so-chu-nha.spec.ts, on a real
// database tests/e2e-db/so-chu-nha.spec.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Role } from "@/generated/ontology";
import { LABELS, type ConceptCode } from "@/generated/labels";
import { SessionRoles } from "@/modules/identity/ui";

import type { OwnerEdited, OwnerRow, OwnersRead } from "../owners";
import { showPhone } from "../phone";

import { CONTACTS_COPY } from "./contacts-copy";

import { OWNER_COPY as C, type OwnerWords } from "./owner-copy";
import { httpOwnerDoor, OwnerDoorProvider, type OwnerDoor } from "./owner-door";
import { useOwnerPart } from "./owner-part";

const notified = vi.hoisted(() => [] as { message: string; undo?: () => void }[]);
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (n: { message: string; undo?: () => void }) => notified.push(n),
}));

// The label table itself (ontology/labels.yaml, drawn by make gen); the page reads the same words through label().
const label = (code: ConceptCode) => LABELS[code].pref;
const WORDS: OwnerWords = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  landlord: label("Landlord"),
  erased: label("ErasedOnRequest"),
  edit: label("Edit"),
  unit: label("Unit"),
};
const OWNER: OwnerRow = {
  id: "owner-1",
  contactId: "contact-1",
  fullName: "[Tên] Chủ 01",
  contactType: "Seller",
  phoneTail: "012",
  contactVersion: 3,
  inCharge: false,
};

/** The same line once the person was erased at their request: the server sends no name and no digit. */
const ERASED: OwnerRow = { ...OWNER, fullName: "", phoneTail: null, erased: true };

function fakeDoor(first: OwnersRead | "forbidden" | null): OwnerDoor & {
  calls: { list: number; add: unknown[]; remove: string[]; edit: unknown[][]; phones: string[] };
} {
  const calls = {
    list: 0,
    add: [] as unknown[],
    remove: [] as string[],
    edit: [] as unknown[][],
    phones: [] as string[],
  };
  let read = first;
  return {
    calls,
    list: vi.fn(async () => {
      calls.list += 1;
      const now = read;
      if (now === null) read = { owners: [], mine: true };
      return now;
    }),
    add: vi.fn(async (_listing, input) => {
      calls.add.push(input);
      const owner = { ...OWNER, id: "owner-new", fullName: input.fullName };
      read = { owners: [owner], mine: true };
      return { kind: "saved" as const, owner, linkedExisting: false };
    }),
    reveal: vi.fn(async () => ({ kind: "shown" as const, phones: ["0900000012"] })),
    remove: vi.fn(async (_listing, ownerId) => {
      calls.remove.push(ownerId);
      read = { owners: [], mine: true };
      return { kind: "removed" as const };
    }),
    contactPhones: vi.fn(async (contactId: string) => {
      calls.phones.push(contactId);
      return { kind: "shown" as const, phones: ["0900000012"] };
    }),
    edit: vi.fn(async (contactId, version, input): Promise<OwnerEdited> => {
      calls.edit.push([contactId, version, input]);
      if (read && typeof read === "object")
        read = {
          ...read,
          owners: read.owners.map((o) =>
            o.contactId === contactId ? { ...o, fullName: input.fullName } : o,
          ),
        };
      return { kind: "saved", fullName: input.fullName, version: version + 1 };
    }),
  };
}

function Part() {
  const part = useOwnerPart({ listingId: "listing-1" });
  if (!part) return null;
  return (
    <section data-testid="part">
      <h3>{part.title}</h3>
      <div>{part.head}</div>
      <div>{part.body}</div>
    </section>
  );
}

function show(roles: Role[], door: OwnerDoor, words: OwnerWords = WORDS) {
  return render(
    <SessionRoles roles={roles}>
      <OwnerDoorProvider live={false} door={door} words={words}>
        <Part />
      </OwnerDoorProvider>
    </SessionRoles>,
  );
}

afterEach(() => {
  cleanup();
  notified.length = 0;
});

describe("owner part (row 13)", () => {
  it("a role with no owner cell draws nothing and never asks the door", async () => {
    for (const roles of [["BuyerAgent"], ["CompanyAdmin"]] as Role[][]) {
      const door = fakeDoor({ owners: [OWNER], mine: false });
      const { container } = show(roles, door);
      await new Promise((r) => setTimeout(r, 0));
      expect(container.innerHTML, roles[0]).toBe("");
      expect(door.calls.list, roles[0]).toBe(0);
      cleanup();
    }
  });

  it("a listing the agent does not keep draws nothing: the door answers forbidden", async () => {
    const door = fakeDoor("forbidden");
    const { container } = show(["ListAgent"], door);
    await waitFor(() => expect(door.calls.list).toBe(1));
    expect(container.innerHTML).toBe("");
  });

  it("a failed read says so with «Thử lại», which reads again", async () => {
    const door = fakeDoor(null);
    show(["TeamLead"], door);
    await screen.findByText(C.loadFailed);
    fireEvent.click(screen.getByRole("button", { name: C.retry }));
    await screen.findByText(C.none);
    expect(door.calls.list).toBe(2);
  });

  it("the owner's number is masked to its last three digits", async () => {
    show(["ListAgent"], fakeDoor({ owners: [OWNER], mine: true }));
    await screen.findByText(OWNER.fullName);
    expect(screen.getByTestId("part").textContent).toContain("012");
    expect(screen.getByTestId("part").textContent).not.toContain("0900");
  });

  it("chủ nhà đã xoá: no number, not even masked, and no «…»", async () => {
    const erased: OwnerRow = { ...OWNER, fullName: "", phoneTail: null, erased: true };
    show(["TeamLead"], fakeDoor({ owners: [{ ...OWNER, id: "owner-2" }, erased], mine: true }));
    await screen.findByText(OWNER.fullName);
    const lines = screen.getAllByRole("listitem");
    const line = lines.find((l) => l.getAttribute("data-owner") === "owner-1")!;
    expect(line.textContent).toContain(label("ErasedOnRequest"));
    expect(line.textContent).not.toContain("•");
    expect(line.querySelector("[data-slot=owner-phone]")).toBeNull();
    expect(line.querySelector("button")).toBeNull();
    // Đối chứng: the owner beside it keeps its masked number and its «…».
    const kept = lines.find((l) => l.getAttribute("data-owner") === "owner-2")!;
    expect(kept.textContent).toContain("012");
    expect(kept.querySelector("button")).not.toBeNull();
  });

  it("số sai: «Lưu» keeps the typed words, shows the error under the number and sends nothing", async () => {
    const door = fakeDoor({ owners: [], mine: true });
    show(["ListAgent"], door);
    fireEvent.click(await screen.findByRole("button", { name: WORDS.add }));
    fireEvent.change(screen.getByLabelText(WORDS.name), { target: { value: "[Tên] Chủ 01" } });
    fireEvent.change(screen.getByLabelText(WORDS.phone), { target: { value: "0900 000" } });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await screen.findByText(C.phoneInvalid(WORDS.phone));
    expect(door.calls.add).toEqual([]);
    expect((screen.getByLabelText(WORDS.name) as HTMLInputElement).value).toBe("[Tên] Chủ 01");
  });

  it("chờ tải: a role that sees every listing's owners draws the part with its waiting frame, aria-busy", async () => {
    const door = fakeDoor({ owners: [], mine: false });
    door.list = vi.fn(() => new Promise<never>(() => {}));
    show(["TeamLead"], door);
    const waiting = await screen.findByText(
      (_, el) => el?.getAttribute("data-slot") === "owner-loading",
    );
    expect(waiting.getAttribute("aria-busy")).toBe("true");
    expect(waiting.querySelector('[data-slot="page-skeleton"]')).not.toBeNull();
  });

  for (const why of ["expired", "offline", "already-owner", "fault"] as const)
    it(`a save the door refuses (${why}) says why in one line and keeps every typed field`, async () => {
      const door = fakeDoor({ owners: [], mine: true });
      door.add = vi.fn(async () => ({ kind: "refused" as const, why }));
      show(["ListAgent"], door);
      fireEvent.click(await screen.findByRole("button", { name: WORDS.add }));
      fireEvent.change(screen.getByLabelText(WORDS.name), { target: { value: "[Tên] Chủ 02" } });
      fireEvent.change(screen.getByLabelText(WORDS.phone), { target: { value: "0900 000 022" } });
      fireEvent.click(screen.getByRole("button", { name: C.save }));
      await screen.findByText(C.refused(why, WORDS.unit));
      expect((screen.getByLabelText(WORDS.name) as HTMLInputElement).value).toBe("[Tên] Chủ 02");
      expect((screen.getByLabelText(WORDS.phone) as HTMLInputElement).value).toBe("0900 000 022");
      expect(notified).toEqual([]);
    });

  it("a reload after a save keeps the part drawn for an agent who keeps the listing", async () => {
    const door = fakeDoor({ owners: [], mine: true });
    show(["ListAgent"], door);
    fireEvent.click(await screen.findByRole("button", { name: WORDS.add }));
    let answer: (read: OwnersRead) => void = () => {};
    door.list = vi.fn(() => new Promise<OwnersRead>((resolve) => (answer = resolve)));
    fireEvent.change(screen.getByLabelText(WORDS.name), { target: { value: "[Tên] Chủ 01" } });
    fireEvent.change(screen.getByLabelText(WORDS.phone), { target: { value: "0900 000 012" } });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await waitFor(() => expect(door.list).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("part").textContent).toContain(WORDS.title);
    expect(screen.getByRole("button", { name: WORDS.add })).toBeTruthy();
    answer({ owners: [{ ...OWNER, id: "owner-new" }], mine: true });
    await screen.findByText(OWNER.fullName);
  });

  it("ghi chủ nhà: «Lưu» sends the three fields, and «Hoàn tác» removes the owner just recorded", async () => {
    const door = fakeDoor({ owners: [], mine: true });
    show(["ListAgent"], door);
    fireEvent.click(await screen.findByRole("button", { name: WORDS.add }));
    fireEvent.change(screen.getByLabelText(WORDS.name), { target: { value: "[Tên] Chủ 01" } });
    fireEvent.change(screen.getByLabelText(WORDS.phone), {
      target: { value: "+84 900 000 012" },
    });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await screen.findByText("[Tên] Chủ 01");
    expect(door.calls.add).toEqual([
      { fullName: "[Tên] Chủ 01", phone: "+84 900 000 012", contactType: "Seller" },
    ]);
    expect(notified.map((n) => n.message)).toEqual([C.added("[Tên] Chủ 01")]);
    notified[0]!.undo!();
    await waitFor(() => expect(door.calls.remove).toEqual(["owner-new"]));
    await screen.findByText(C.none);
  });
});

/** Opens the «…» of one owner and gives the words of its items, in order. */
async function openMore(name: string): Promise<string[]> {
  const trigger = await screen.findByRole("button", { name: C.moreOn(name) });
  await act(async () => {
    fireEvent.click(trigger);
  });
  return (await screen.findAllByRole("menuitem")).map((el) => el.textContent ?? "");
}

async function chooseEdit(name: string) {
  await openMore(name);
  const item = screen.getAllByRole("menuitem").find((el) => el.textContent === WORDS.edit)!;
  await act(async () => {
    fireEvent.click(item);
  });
}

// Row 18b (AC-6): the Edit item of an owner edits the contact through the contact's own door of row 13a; the cell of who may is
// the one of updateContact (Hỏi-6): the member in charge of the contact, and the team lead.
describe("owner part · sửa chủ nhà (row 18b)", () => {
  it("the Edit item stands before the removal; it opens the name and the numbers, «Thêm số» adds one, «Lưu» sends one edit with the version", async () => {
    const door = fakeDoor({ owners: [OWNER], mine: true });
    show(["TeamLead"], door);
    await screen.findByText(OWNER.fullName);
    expect(await openMore(OWNER.fullName)).toEqual([WORDS.reveal, WORDS.edit, WORDS.remove]);
    const item = screen.getAllByRole("menuitem").find((el) => el.textContent === WORDS.edit)!;
    await act(async () => {
      fireEvent.click(item);
    });
    const name = (await screen.findByLabelText(WORDS.name)) as HTMLInputElement;
    expect(name.value).toBe(OWNER.fullName);
    expect(door.calls.phones).toEqual(["contact-1"]);
    expect((screen.getByLabelText(WORDS.phone) as HTMLInputElement).value).toBe(
      showPhone("0900000012"),
    );
    fireEvent.change(name, { target: { value: "[Tên] Chủ 01 Mới" } });
    fireEvent.click(screen.getByRole("button", { name: CONTACTS_COPY.addPhone }));
    fireEvent.change(screen.getByLabelText(`${WORDS.phone} 2`), {
      target: { value: "0900 000 014" },
    });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await screen.findByText("[Tên] Chủ 01 Mới");
    expect(door.calls.edit).toEqual([
      [
        "contact-1",
        3,
        { fullName: "[Tên] Chủ 01 Mới", phones: [showPhone("0900000012"), "0900 000 014"] },
      ],
    ]);
    expect(notified.map((n) => n.message)).toEqual([CONTACTS_COPY.saved("[Tên] Chủ 01 Mới")]);
    expect(screen.queryByLabelText(WORDS.name)).toBeNull();
  });

  it("a save from an old version says who saved meanwhile, keeps the box and what was typed, and saves nothing", async () => {
    const door = fakeDoor({ owners: [OWNER], mine: true });
    door.edit = vi.fn(async () => ({
      kind: "refused" as const,
      why: "conflict" as const,
      by: "[Tên] Đồng nghiệp 02",
      version: 5,
    }));
    show(["TeamLead"], door);
    await chooseEdit(OWNER.fullName);
    const name = (await screen.findByLabelText(WORDS.name)) as HTMLInputElement;
    fireEvent.change(name, { target: { value: "[Tên] Chủ 01 Mới" } });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(CONTACTS_COPY.conflict.why("[Tên] Đồng nghiệp 02"));
    expect((screen.getByLabelText(WORDS.name) as HTMLInputElement).value).toBe("[Tên] Chủ 01 Mới");
    expect(notified).toEqual([]);
  });

  // S4-r8 t1 (decision 0056, L2): the colleague's save is only passed over by someone who chose to.
  it("after a conflict «Lưu» sends the old version again until «Giữ bản của tôi» is chosen, so the colleague's save stays", async () => {
    const door = fakeDoor({ owners: [OWNER], mine: true });
    const sent: number[] = [];
    door.edit = vi.fn(async (_id: string, version: number) => {
      sent.push(version);
      return version === 5
        ? { kind: "saved" as const, fullName: "[Tên] Chủ 01 Mới", version: 6 }
        : {
            kind: "refused" as const,
            why: "conflict" as const,
            by: "[Tên] Đồng nghiệp 02",
            version: 5,
          };
    });
    show(["TeamLead"], door);
    await chooseEdit(OWNER.fullName);
    fireEvent.change(await screen.findByLabelText(WORDS.name), {
      target: { value: "[Tên] Chủ 01 Mới" },
    });
    const save = async () => {
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: C.save }));
      });
    };
    await save();
    await save();
    expect(sent, "no save takes the colleague's version unasked").toEqual([3, 3]);
    expect((await screen.findByRole("alert")).textContent).toContain(
      CONTACTS_COPY.conflict.why("[Tên] Đồng nghiệp 02"),
    );
    expect(notified).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: CONTACTS_COPY.conflict.keepMine }));
    await save();
    expect(sent).toEqual([3, 3, 5]);
    expect(notified.map((n) => n.message)).toEqual([CONTACTS_COPY.saved("[Tên] Chủ 01 Mới")]);
  });

  // S4-r9 t1: two saves at the same moment, over the real door. The first answer holds no version; by the next press
  // the colleague's save is there to be read, so the conflict is whole.
  it("a conflict that could not be read keeps the box, the typed name and the version; the next «Lưu» meets the whole conflict", async () => {
    const answers = [
      { error: "conflict" },
      { error: "conflict", by: "[Tên] Đồng nghiệp 02", latest: { version: 4 } },
    ];
    const sent: unknown[] = [];
    const real = httpOwnerDoor({
      online: () => true,
      fetch: (async (_url: string, init?: RequestInit) => {
        sent.push((JSON.parse(String(init?.body)) as { version: unknown }).version);
        return new Response(JSON.stringify(answers[sent.length - 1]), { status: 409 });
      }) as unknown as typeof fetch,
    });
    const door = fakeDoor({ owners: [OWNER], mine: true });
    door.edit = vi.fn(real.edit!);
    show(["TeamLead"], door);
    await chooseEdit(OWNER.fullName);
    fireEvent.change(await screen.findByLabelText(WORDS.name), {
      target: { value: "[Tên] Chủ 01 Mới" },
    });
    const save = async () => {
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: C.save }));
      });
    };
    await save();
    await screen.findByText(C.refused("fault", WORDS.unit));
    expect(screen.queryByRole("button", { name: CONTACTS_COPY.conflict.keepMine })).toBeNull();
    expect((screen.getByLabelText(WORDS.name) as HTMLInputElement).value).toBe("[Tên] Chủ 01 Mới");
    await save();
    expect(sent).toEqual([3, 3]);
    await screen.findByText(CONTACTS_COPY.conflict.why("[Tên] Đồng nghiệp 02"));
    expect((screen.getByLabelText(WORDS.name) as HTMLInputElement).value).toBe("[Tên] Chủ 01 Mới");
    expect(notified).toEqual([]);
  });

  // S4-r6 t1, t5: the numbers a person revealed are the old ones once the contact was saved, by them or by a colleague.
  it.each([
    ["their own save", "save"],
    ["taking the colleague's version after a conflict", "theirs"],
  ])("a revealed number is not kept past %s: the line is masked again", async (_name, way) => {
    const door = fakeDoor({ owners: [OWNER], mine: true });
    if (way === "theirs")
      door.edit = vi.fn(async () => ({
        kind: "refused" as const,
        why: "conflict" as const,
        by: "[Tên] Đồng nghiệp 02",
        version: 5,
      }));
    show(["TeamLead"], door);
    await screen.findByText(OWNER.fullName);
    const dialled = () => document.querySelectorAll('a[href^="tel:"]').length;
    await openMore(OWNER.fullName);
    await act(async () => {
      fireEvent.click(
        screen.getAllByRole("menuitem").find((el) => el.textContent === WORDS.reveal)!,
      );
    });
    // Control: the old number is drawn and can be called before the save.
    await waitFor(() => expect(dialled()).toBe(1));
    await chooseEdit(OWNER.fullName);
    fireEvent.change(await screen.findByLabelText(WORDS.phone), {
      target: { value: "0900 000 014" },
    });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    if (way === "theirs")
      fireEvent.click(
        await screen.findByRole("button", { name: CONTACTS_COPY.conflict.useTheirs }),
      );
    await waitFor(() => expect(screen.queryByLabelText(WORDS.name)).toBeNull());
    await waitFor(() => expect(dialled()).toBe(0));
    expect(await openMore(OWNER.fullName)).toContain(WORDS.reveal);
  });

  // Row 18b, a whole-class sweep (decision 0056): every button of the owner edit, the conflict row's included, sits in a
  // row that gives it a 44 px touch box below 768 px; the size itself is measured by the e2e «bốn khổ».
  it("every button of the owner edit, the conflict row's too, sits in a row with the touch box", async () => {
    const door = fakeDoor({ owners: [OWNER], mine: true });
    door.edit = vi.fn(async () => ({
      kind: "refused" as const,
      why: "conflict" as const,
      by: "[Tên] Đồng nghiệp 02",
      version: 5,
    }));
    show(["TeamLead"], door);
    await chooseEdit(OWNER.fullName);
    fireEvent.click(await screen.findByRole("button", { name: C.save }));
    await screen.findByRole("alert");
    const edit = document.querySelector('[data-slot="owner-edit"]')!;
    const buttons = [...edit.querySelectorAll("button")];
    expect(buttons.map((b) => b.textContent)).toEqual(
      expect.arrayContaining([
        CONTACTS_COPY.conflict.keepMine,
        CONTACTS_COPY.conflict.useTheirs,
        CONTACTS_COPY.addPhone,
      ]),
    );
    for (const b of buttons)
      expect(b.parentElement!.className, b.textContent ?? "").toContain(
        "max-md:[&>button]:min-h-11",
      );
  });

  it("a wrong number shows its error under the number and sends nothing", async () => {
    const door = fakeDoor({ owners: [OWNER], mine: true });
    show(["TeamLead"], door);
    await chooseEdit(OWNER.fullName);
    fireEvent.change(await screen.findByLabelText(WORDS.phone), { target: { value: "0900 000" } });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await screen.findByText(C.phoneInvalid(WORDS.phone));
    expect(door.calls.edit).toEqual([]);
  });

  // S4-r6 t3, the class in the record: someone else erased this owner's contact while the part was open. The server
  // answers the reveal with 403 (no number is left) and the contact's own commands with 409 erased (here not-found).
  it.each(["reveal", "edit, refused as it opens", "edit, refused on save"])(
    "đã xoá ở nơi khác: %s reads the owners again, and the line turns to the erased one",
    async (step) => {
      const door = fakeDoor({ owners: [OWNER], mine: true });
      const erased = { owners: [ERASED], mine: true };
      const refuse = (why: "forbidden" | "not-found") => async () => {
        door.list = async () => erased;
        return { kind: "refused" as const, why };
      };
      if (step === "reveal") door.reveal = refuse("forbidden");
      if (step === "edit, refused as it opens") door.contactPhones = refuse("not-found");
      if (step === "edit, refused on save") door.edit = refuse("not-found");
      show(["TeamLead"], door);
      const part = await screen.findByTestId("part");
      await screen.findByText(OWNER.fullName);
      if (step === "reveal") {
        await openMore(OWNER.fullName);
        await act(async () => {
          fireEvent.click(
            screen.getAllByRole("menuitem").find((el) => el.textContent === WORDS.reveal)!,
          );
        });
      } else {
        await chooseEdit(OWNER.fullName);
        if (step === "edit, refused on save") {
          await screen.findByDisplayValue(OWNER.fullName);
          // Control of the scan below: the whole number is in the open edit, as the screen writes it.
          expect(screen.getByDisplayValue("0900 000 012")).not.toBeNull();
          await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: C.save }));
          });
        }
      }
      await waitFor(() => expect(part.textContent).toContain(WORDS.erased));
      expect(part.textContent).not.toContain(OWNER.fullName);
      expect(part.textContent).not.toContain(OWNER.phoneTail);
      expect(document.querySelector('[data-slot="owner-edit"]')).toBeNull();
      expect(part.innerHTML).not.toMatch(/0900 ?000 ?012/);
      expect(notified.map((n) => n.message)).toEqual([CONTACTS_COPY.erase.already()]);
    },
  );

  it("who has the Edit item: the agent in charge of the contact and the team lead; not an agent who only keeps the unit", async () => {
    show(["ListAgent"], fakeDoor({ owners: [OWNER], mine: true }));
    await screen.findByText(OWNER.fullName);
    expect(await openMore(OWNER.fullName)).toEqual([WORDS.reveal, WORDS.remove]);
    cleanup();
    show(["ListAgent"], fakeDoor({ owners: [{ ...OWNER, inCharge: true }], mine: true }));
    await screen.findByText(OWNER.fullName);
    expect(await openMore(OWNER.fullName)).toEqual([WORDS.reveal, WORDS.edit, WORDS.remove]);
  });

  it("a page that lends no edit word draws no Edit item, even for the team lead", async () => {
    const { edit: _edit, ...without } = WORDS;
    show(["TeamLead"], fakeDoor({ owners: [OWNER], mine: true }), without);
    await screen.findByText(OWNER.fullName);
    expect(await openMore(OWNER.fullName)).toEqual([WORDS.reveal, WORDS.remove]);
  });

  // What is read here is the pages' source; that the item is drawn in the record is measured in the browser, by «sửa chủ
  // nhà» of tests/e2e and tests/e2e-db (S4-r6 t14).
  it("the source of both pages that lend the owner part holds the edit word", () => {
    const root = join(__dirname, "..", "..", "..", "..");
    for (const page of ["src/app/(app)/page.tsx", "src/app/(app)/inventory/page.tsx"]) {
      const text = readFileSync(join(root, page), "utf8");
      const words = /const OWNER_WORDS: OwnerWords = \{[\s\S]*?\n\};/.exec(text)?.[0] ?? "";
      expect(words, page).not.toBe("");
      expect(words, page).toContain('edit: label("Edit")');
    }
  });
});
