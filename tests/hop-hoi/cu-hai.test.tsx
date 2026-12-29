// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-7 and AC-8 (E8, E9): the press that brought a confirm box up is never its answer,
// wherever on the button the next one lands and whatever makes it; after 0.6 seconds one press does the work once.
// The boxes of lists (a contact, a unit, an owner, a view, an entry of the company's layer) are one box, drawn by
// `useChange`; canh.test.ts holds that no other place draws a confirm box of its own.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UndoHandoverDialog } from "@/app/(app)/settings/handover/handover-dialog";
import { LockDialog } from "@/app/(app)/settings/members/member-dialogs";
import { RowActions } from "@/components/candidate/row-actions";
import { FormDialog } from "@/components/candidate/form-dialog";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import { LINK_COPY } from "@/modules/company-config/ui/copy";
import { PendingProjectsPart } from "@/modules/company-config/ui/link-project";
import { SessionRoles } from "@/modules/identity/ui";
import { SavedViewMenu } from "@/modules/listings/ui/saved-view-menu";
import { ChannelSettings } from "@/modules/messaging/ui/channel-settings";
import { CHANNEL_COPY } from "@/modules/messaging/ui/copy";

import * as P from "../support/inventory-page";
import { clockAhead } from "../support/second-press";

vi.mock("server-only", () => ({}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/settings",
  useSearchParams: () => new URLSearchParams(""),
}));

/** What the pressed button did, once for each time it did it. */
const did = vi.fn();
const words = new Proxy({}, { get: (_, key) => String(key) }) as never;
const VIEW = new Proxy({ rename: "Đổi tên", remove: "Xoá góc nhìn" } as Record<string, string>, {
  get: (own, key) => own[String(key)] ?? String(key),
}) as never;
const LINKED = {
  id: "own-1",
  name: "[MAU] Khu Hoa Nắng",
  units: 5,
  sameNameInCatalog: false,
  linkedTo: { subdivisionKey: "vnre-1", name: "[MAU] Sông Xanh" },
};
let pass: ReturnType<typeof clockAhead>;
beforeEach(() => {
  P.pageBrowser();
  did.mockReset();
  pass = clockAhead();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_: string, init?: RequestInit) => {
      if ((init?.method ?? "GET") === "GET") return Response.json({ pendingProjects: [LINKED] });
      did();
      return Response.json({
        kept: 0,
        returned: 0,
        stayed: 0,
        state: "disconnected",
        notice: null,
      });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const press = (name: string | RegExp) => P.press(screen.getAllByRole("button", { name })[0]);
const item = async (more: string | RegExp, name: string) => {
  await press(more);
  await P.press(await screen.findByRole("menuitem", { name }));
};
/** Each confirm box: how it comes up, where it is drawn, and the words of the button that does the work. */
const BOXES: Record<
  string,
  { up: () => Promise<unknown>; slot: string; does: string; not?: string }
> = {
  "taking a row out of a list": {
    up: async () => {
      render(
        <SessionRoles roles={["TeamLead"]}>
          <RowActions
            title="[Tên] A"
            mine
            actions={[
              {
                action: "removeContact",
                label: "Xoá",
                remove: { verb: "Xoá liên hệ", what: "Mất.", done: "Đã xoá.", apply: did },
              },
            ]}
          />
        </SessionRoles>,
      );
      await item(/./, "Xoá");
    },
    slot: "confirm-change",
    does: "Xoá liên hệ",
  },
  "removing a view": {
    up: async () => {
      render(
        <SessionRoles roles={["ListAgent"]}>
          <SavedViewMenu id="v1" name="Căn của tôi" taken={[]} labels={VIEW} />
        </SessionRoles>,
      );
      await item(/./, "Xoá góc nhìn");
    },
    slot: "confirm-change",
    does: "Xoá góc nhìn",
  },
  "disconnecting Zalo": {
    up: async () => {
      render(
        <ChannelSettings
          initial={{ state: "connected", accountName: "[Tên]", notice: null }}
          now="2026-12-27T03:00:00Z"
          name="Zalo"
        />,
      );
      await press(CHANNEL_COPY.disconnect);
    },
    slot: "confirm-change",
    does: CHANNEL_COPY.disconnect,
    not: CHANNEL_COPY.off.keep,
  },
  "locking a member": {
    up: async () => {
      const member = { userId: "x", name: "[Tên] X", roles: ["ListAgent"] } as never;
      render(<LockDialog member={member} labels={words} lock={words} onLocked={() => {}} />);
      await press(/./);
    },
    slot: "lock-dialog",
    does: "confirmLock",
  },
  "taking a handover back": {
    up: async () => {
      const row = {
        userId: "x",
        name: "[Tên] X",
        listings: 3,
        contacts: 4,
        last: { id: "h1", undone: false, at: "2026-12-26T03:00:00Z" },
      } as never;
      render(<UndoHandoverDialog row={row} labels={words} onUndone={() => {}} />);
      await press(/./);
    },
    slot: "undo-handover-dialog",
    does: "confirmUndo",
  },
  "taking a project's link back": {
    up: async () => {
      render(
        <SessionRoles roles={["TeamLead"]}>
          <PendingProjectsPart />
        </SessionRoles>,
      );
      await P.settle();
      await press(new RegExp(`^${LINK_COPY.unlink.open}`));
    },
    slot: "unlink-dialog",
    does: LINK_COPY.unlink.open,
  },
};

const inBox = (slot: string, name: string) => {
  const box = P.slot(slot);
  return box && within(box).queryByRole("button", { name });
};
/** One press of each kind, as a browser reports it: a key that is not taken away presses the button by itself. */
const PRESSES: Record<string, (el: HTMLElement, off: number) => void> = {
  "a mouse": (el, off) => {
    const at = { clientX: 100 + off, clientY: 100, detail: 1, pointerType: "mouse" };
    fireEvent.pointerDown(el, at);
    fireEvent.pointerUp(el, at);
    fireEvent.click(el, at);
  },
  "a finger": (el, off) => {
    const at = { clientX: 100 + off, clientY: 100, detail: 1, pointerType: "touch" };
    fireEvent.pointerDown(el, at);
    fireEvent.pointerUp(el, at);
    fireEvent.click(el, at);
  },
  Enter: (el) => {
    if (fireEvent.keyDown(el, { key: "Enter" })) fireEvent.click(el, { detail: 0 });
  },
  Space: (el) => {
    const goes = fireEvent.keyDown(el, { key: " " });
    if (fireEvent.keyUp(el, { key: " " }) && goes) fireEvent.click(el, { detail: 0 });
  },
};
const HELD = (el: HTMLElement) => {
  if (fireEvent.keyDown(el, { key: "Enter", repeat: true })) fireEvent.click(el, { detail: 0 });
};
const by = async (how: (el: HTMLElement, off: number) => void, el: HTMLElement | null, off = 0) => {
  expect(el, "the button that does the work").toBeTruthy();
  await act(async () => how(el!, off));
  await P.settle();
};

describe("cu-hai", () => {
  for (const [name, b] of Object.entries(BOXES)) {
    const does = () => inBox(b.slot, b.does);
    for (const gap of [90, 157, 250, 400, 590])
      it(`${name}: ${gap} ms after it is drawn, no press is its answer`, async () => {
        await b.up();
        await pass(gap);
        const wrong: string[] = [];
        for (const [kind, how] of Object.entries(PRESSES))
          for (const off of kind.startsWith("a ") ? [0, 24, 40] : [0]) {
            await by(how, does(), off);
            if (did.mock.calls.length) wrong.push(`${kind} at ${off} px`);
            did.mockClear();
            // Answered or not, a press this early leaves the box there: the presses after it are asked of it too.
            expect(wrong, `answered by the press that opened it: ${name}`).toEqual([]);
            expect(does(), `the box went away: ${name}, ${kind} at ${off} px`).toBeTruthy();
          }
        await by(HELD, does());
        if (did.mock.calls.length) wrong.push("Enter held");
        expect(wrong, `answered by the press that opened it: ${name}`).toEqual([]);
        expect(does(), `the box went away: ${name}`).toBeTruthy();
      });
  }
});

describe("cu-hai, the second time", () => {
  it("a question asked again long after waits again", async () => {
    await BOXES["taking a row out of a list"]!.up();
    await pass(2000);
    await by(PRESSES["a mouse"]!, inBox("confirm-change", FRAME_COPY.confirm.cancel));
    await P.frame();
    await P.frame();
    expect(P.slot("confirm-change")).toBeNull();
    await item(/./, "Xoá");
    await pass(90);
    await by(PRESSES["a mouse"]!, inBox("confirm-change", "Xoá liên hệ"));
    expect(did, "answered by the press that opened it: the second time").not.toHaveBeenCalled();
    await pass(520);
    await by(PRESSES["a mouse"]!, inBox("confirm-change", "Xoá liên hệ"));
    expect(did).toHaveBeenCalledTimes(1);
  });
});

describe("cu-that", () => {
  for (const [name, b] of Object.entries(BOXES)) {
    const does = () => inBox(b.slot, b.does);
    for (const gap of [610, 900])
      for (const [kind, how] of Object.entries(PRESSES))
        it(`${name}: ${kind} ${gap} ms after it is drawn does the work once`, async () => {
          await b.up();
          await pass(gap);
          await by(how, does());
          expect(did, `a press of its own is lost: ${name}`).toHaveBeenCalledTimes(1);
        });
    it(`${name}: two presses, at 610 and 700 ms, do the work once`, async () => {
      await b.up();
      await pass(610);
      const button = does();
      await act(async () => {
        PRESSES["a mouse"]!(button!, 0);
      });
      await pass(90);
      if (button?.isConnected) await by(PRESSES["a mouse"]!, button);
      expect(did).toHaveBeenCalledTimes(1);
    });
    it(`${name}: the button that leaves things as they are takes a press at 90 ms`, async () => {
      await b.up();
      await pass(90);
      await by(PRESSES["a mouse"]!, inBox(b.slot, b.not ?? FRAME_COPY.confirm.cancel));
      await P.frame();
      await P.frame();
      expect(does(), `the way out was held: ${name}`).toBeNull();
      expect(did).not.toHaveBeenCalled();
    });
  }
  it("a screen reader presses the button for the person: no finger, no key, no wait", async () => {
    await BOXES["taking a row out of a list"]!.up();
    await pass(90);
    await by((el) => fireEvent.click(el, { detail: 0 }), inBox("confirm-change", "Xoá liên hệ"));
    expect(did).toHaveBeenCalledTimes(1);
  });
  it("a box one types in takes «Lưu» at 90 ms", async () => {
    render(
      <FormDialog
        title={label("Edit")}
        description="Một ô."
        submitLabel="Lưu"
        busyLabel="Đang lưu…"
        busy={false}
        open
        onOpenChange={() => {}}
        onSubmit={did}
      >
        <input aria-label="Ô" />
      </FormDialog>,
    );
    await pass(90);
    await by(PRESSES["a mouse"]!, inBox("form-dialog", "Lưu"));
    expect(did).toHaveBeenCalledTimes(1);
  });
});
