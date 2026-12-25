// @vitest-environment jsdom
// decision:action-buttons
// Row 9e (bo-nut-theo-quyen), AC-4 and AC-5: the «…» of a record and its removing confirmation.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, expectTypeOf, it, vi } from "vitest";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { NavItem } from "@/components/templates/nav-items";
import type { ActionSpec } from "@/generated/ontology";

import { tallGridViewport } from "../../../tests/virtual-viewport";

import {
  ActionPermissionProvider,
  type ActionPermission,
  type PermissionAction,
} from "./action-permission";
import { typedColumn } from "./column-kind";
import {
  columnRoomCh,
  DataRegion,
  frozenFirstColumnCapCh,
  minimumGridCh,
  rowActionsCh,
  type GridRow,
} from "./data-region";
import { RecordActions, RowActions, type RecordAction } from "./row-actions";

afterEach(() => cleanup());

const everything: ActionPermission = () => true;
const ownOnly: ActionPermission = (_action, mine) => mine;

function actions(apply = vi.fn(async () => {})): RecordAction[] {
  return [
    {
      action: "removeListing",
      label: "Bỏ dòng",
      remove: { verb: "Bỏ dòng S1.01-1201", what: "Dòng rời danh sách.", done: "Đã xoá.", apply },
    },
    { action: "updateListing", label: "Đổi giá", onSelect: () => {} },
    { action: "mergeContacts", label: "Gộp", onSelect: () => {} },
  ];
}

function show(permitted: ActionPermission, list: RecordAction[], mine = true) {
  return render(
    <ActionPermissionProvider permitted={permitted}>
      <RowActions actions={list} mine={mine} title="S1.01-1201" />
    </ActionPermissionProvider>,
  );
}

async function openMenu() {
  const trigger = screen.getByRole("button", { name: /S1\.01-1201/ });
  await act(async () => {
    fireEvent.click(trigger);
  });
  await screen.findAllByRole("menuitem");
}

/** The menu's order: ordinary items, one separator, then removing items in red. Returns every break of the rule. */
function orderBreaks(menu: HTMLElement): string[] {
  const parts = [...menu.querySelectorAll('[role="menuitem"], [role="separator"]')];
  const kinds = parts.map((el) =>
    el.getAttribute("role") === "separator"
      ? "line"
      : el.getAttribute("data-variant") === "destructive"
        ? "remove"
        : "plain",
  );
  const firstRemove = kinds.indexOf("remove");
  const failures: string[] = [];
  if (firstRemove >= 0 && kinds.slice(firstRemove).some((k) => k === "plain"))
    failures.push("thu-tu-trong-menu");
  const hasPlain = kinds.includes("plain");
  if (hasPlain && firstRemove >= 0 && kinds[firstRemove - 1] !== "line")
    failures.push("thu-tu-trong-menu: no line before removing items");
  return failures;
}

/** The store's cancel button of a confirmation (AC-5 calls it «Huỷ»; the store's word is FRAME_COPY.confirm.cancel). */
const CANCEL = FRAME_COPY.confirm.cancel;

/** Focus at the cancel button when the confirmation opens. */
function focusBreak(): string[] {
  const cancel = screen.getByRole("button", { name: CANCEL });
  return document.activeElement === cancel ? [] : ["hop-go-focus-huy"];
}

describe("thu-tu-trong-menu", () => {
  it("ordinary actions first, then a line, then removing ones in red", async () => {
    show(everything, actions());
    await openMenu();
    const menu = screen.getByRole("menu");
    expect(orderBreaks(menu)).toEqual([]);
    const items = screen.getAllByRole("menuitem").map((el) => el.textContent);
    expect(items).toEqual(["Đổi giá", "Gộp", "Bỏ dòng"]);
    expect(screen.getByRole("menuitem", { name: "Bỏ dòng" }).getAttribute("data-variant")).toBe(
      "destructive",
    );
  });

  it("break: a menu with the removing action at the top names the rule", () => {
    const menu = document.createElement("div");
    menu.innerHTML =
      '<div role="menuitem" data-variant="destructive">Bỏ dòng</div><div role="separator"></div><div role="menuitem">Đổi giá</div>';
    expect(orderBreaks(menu)).toContain("thu-tu-trong-menu");
  });
});

describe("menu-rong-khong-hien", () => {
  // Row 18b: a removing action with a dialog of its own joins the red group; without the flag nothing moves.
  it("danger: an item that opens its own dialog sits last in red and only calls its onSelect", async () => {
    const own = vi.fn();
    // Listed first among the ordinary ones by the caller; the flag alone moves it behind the line.
    show(everything, [
      ...actions().slice(1),
      { action: "eraseContactPersonalData", label: "Xoá riêng", onSelect: own, danger: true },
    ]);
    await openMenu();
    expect(orderBreaks(screen.getByRole("menu"))).toEqual([]);
    const last = screen.getAllByRole("menuitem").at(-1)!;
    expect(last.textContent).toBe("Xoá riêng");
    expect(last.getAttribute("data-variant")).toBe("destructive");
    await act(async () => {
      fireEvent.click(last);
    });
    expect(own).toHaveBeenCalledOnce();
    expect(document.querySelector('[data-slot="confirm-change"]')).toBeNull();
  });

  it("without danger the same item stays with the ordinary ones, not red", async () => {
    show(everything, [
      { action: "eraseContactPersonalData", label: "Xoá riêng", onSelect: () => {} },
      ...actions(),
    ]);
    await openMenu();
    const item = screen.getByRole("menuitem", { name: "Xoá riêng" });
    expect(item.getAttribute("data-variant")).not.toBe("destructive");
    expect(screen.getAllByRole("menuitem").at(-1)!.textContent).toBe("Bỏ dòng");
  });

  it("nothing permitted: no «…» in the page", () => {
    show(() => false, actions());
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("an empty list: no «…»", () => {
    show(everything, []);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("own scope on someone else's record drops the action; the rest stays", async () => {
    show(ownOnly, actions(), false);
    expect(screen.queryByRole("button")).toBeNull();
  });

  // Row ZL-4: some actions have an «own» of their own. Inviting an owner asks who keeps the unit, editing the contact asks
  // who is in charge of it, and both stand in one «…».
  it("an action's own mine decides for that action only, both ways", async () => {
    show(ownOnly, [{ ...actions()[1]!, mine: true }, actions()[2]!, actions()[0]!], false);
    await openMenu();
    expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual(["Đổi giá"]);
    cleanup();
    show(ownOnly, [{ ...actions()[1]!, mine: false }, actions()[2]!], true);
    await openMenu();
    expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual(["Gộp"]);
  });

  it("an action's own mine gives nothing the role does not have", () => {
    show(() => false, [{ ...actions()[1]!, mine: true }], false);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("outside a permission provider nothing is permitted", () => {
    render(<RowActions actions={actions()} mine title="S1.01-1201" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

// Row ZL-4, AC-2 and AC-6; «Chuẩn nút dùng chung» 2 of design/behaviors.md: an action the state of things holds back gives its
// place to a line that says why, never to a dimmed button and never to nothing.
describe("dong-khoa", () => {
  const WHY = "Đã hết lượt.";
  const held = (onSelect = vi.fn()): RecordAction => ({
    action: "mergeContacts",
    label: "Gộp",
    onSelect,
    locked: WHY,
  });

  it("the line stands in the action's own place and does nothing when pressed", async () => {
    const onSelect = vi.fn();
    show(everything, [actions()[1]!, held(onSelect), actions()[0]!]);
    await openMenu();
    expect(orderBreaks(screen.getByRole("menu"))).toEqual([]);
    const items = screen.getAllByRole("menuitem");
    expect(items.map((el) => el.textContent)).toEqual(["Đổi giá", WHY, "Bỏ dòng"]);
    const line = items[1]!;
    expect(line.getAttribute("aria-disabled")).toBe("true");
    expect(line.querySelector("svg"), "no lock").not.toBeNull();
    // The supplier's item dims whatever carries this mark.
    expect(line.hasAttribute("data-disabled"), "a dimmed line").toBe(false);
    await act(async () => {
      fireEvent.click(line);
      fireEvent.keyDown(line, { key: "Enter" });
    });
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("the arrow keys come to the line, so a keyboard and a screen reader meet the reason", async () => {
    show(everything, [actions()[1]!, held()]);
    await openMenu();
    const menu = screen.getByRole("menu");
    for (let i = 0; i < 3 && document.activeElement?.textContent !== WHY; i += 1)
      await act(async () => {
        fireEvent.keyDown(
          document.activeElement === document.body ? menu : document.activeElement!,
          {
            key: "ArrowDown",
          },
        );
      });
    expect(document.activeElement?.textContent).toBe(WHY);
  });

  it("nothing but the line: the «…» is still there", async () => {
    show(everything, [held()]);
    await openMenu();
    expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual([WHY]);
  });

  it("permission comes first: who may not do it reads no reason", async () => {
    show(ownOnly, [held()], false);
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();
    show((action) => action !== "mergeContacts", [actions()[1]!, held()]);
    await openMenu();
    expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual(["Đổi giá"]);
  });

  it("a place that shows its actions as buttons says the reason in place of the button", () => {
    render(
      <ActionPermissionProvider permitted={everything}>
        <RowActions actions={[held(), actions()[1]!]} mine title="S1.01-1201" direct />
      </ActionPermissionProvider>,
    );
    expect(screen.getAllByRole("button").map((el) => el.textContent)).toEqual(["Đổi giá"]);
    expect(screen.getByText(WHY)).toBeTruthy();
    // Enter on the cell of a grid presses the first button there is.
    expect(document.querySelector('[data-slot="row-actions"]')!.textContent).toBe("Đổi giá");
  });

  it("a menu without one is drawn as before", async () => {
    show(everything, actions());
    await openMenu();
    const menu = screen.getByRole("menu");
    expect(menu.className).not.toContain("w-64");
    for (const item of screen.getAllByRole("menuitem")) {
      expect(item.getAttribute("aria-disabled")).toBeNull();
      expect(item.getAttribute("data-locked")).toBeNull();
      expect(item.querySelector("svg")).toBeNull();
    }
  });
});

describe("hop-go", () => {
  async function openRemove(apply = vi.fn(async () => {})) {
    show(everything, actions(apply));
    await openMenu();
    await act(async () => {
      fireEvent.click(screen.getByRole("menuitem", { name: "Bỏ dòng" }));
    });
    await screen.findByRole("dialog");
    return apply;
  }

  it("hop-go-focus-huy: focus starts at «Huỷ» and Esc cancels", async () => {
    const apply = await openRemove();
    await waitFor(() => expect(focusBreak()).toEqual([]));
    await act(async () => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(apply).not.toHaveBeenCalled();
  });

  it("break: focus on the confirm button names the case", async () => {
    await openRemove();
    screen.getByRole("button", { name: "Bỏ dòng S1.01-1201" }).focus();
    expect(focusBreak()).toEqual(["hop-go-focus-huy"]);
  });

  it("hop-go-dong-tu-danh-tu: the confirm button carries the verb and noun of the action", async () => {
    const apply = await openRemove();
    const confirm = screen.getByRole("button", { name: "Bỏ dòng S1.01-1201" });
    expect(screen.getByRole("dialog").textContent).toContain("Dòng rời danh sách.");
    await act(async () => {
      fireEvent.click(confirm);
    });
    await waitFor(() => expect(apply).toHaveBeenCalledTimes(1));
  });

  it("the confirm button of a removal keeps the default look until the red button reads 4.5:1 (row 13a, G-0712-43)", async () => {
    await openRemove();
    const confirm = screen.getByRole("button", { name: "Bỏ dòng S1.01-1201" });
    expect(confirm.className).toContain("bg-primary");
    expect(confirm.className).not.toContain("text-destructive");
  });

  it("huy-khong-gui: «Huỷ» sends nothing", async () => {
    const apply = await openRemove();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: CANCEL }));
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(apply).not.toHaveBeenCalled();
  });
});

// AC-3 (S4 round 1, finding t1): an action named in a row or record menu, or in an App Shell entry, must be a row of
// the permission table, or `make typecheck` fails. If the type loosens back to a plain string, the @ts-expect-error
// lines below are no longer errors and the type check fails on them instead: the pair turns red either way.
describe("thao-tac-ngoai-bang: menus and sidebar entries name rows of the permission table", () => {
  it("the action type is exactly the table's names", () => {
    expectTypeOf<PermissionAction>().toEqualTypeOf<ActionSpec["name"]>();
    expectTypeOf<RecordAction["action"]>().toEqualTypeOf<ActionSpec["name"]>();
    expectTypeOf<NonNullable<NavItem["action"]>>().toEqualTypeOf<ActionSpec["name"]>();
  });

  it("break: a name outside the table does not type-check", () => {
    const known: RecordAction = { action: "removeListing", label: "x", onSelect: () => {} };
    // @ts-expect-error -- "deleteEverything" is not a row of ontology/actions.yaml
    const unknown: RecordAction = { action: "deleteEverything", label: "x", onSelect: () => {} };
    // @ts-expect-error -- an App Shell entry cannot name an action outside the table either
    const entry: NavItem = { href: "/x", title: "x", action: "deleteEverything" };
    expect([known, unknown, entry]).toHaveLength(3);
  });
});

describe("record-actions", () => {
  it("the main button shows only when permitted, beside the «…» of the rest", () => {
    render(
      <ActionPermissionProvider permitted={(action) => action !== "updateListing"}>
        <RecordActions
          main={{ action: "updateListing", label: "Đổi giá", onSelect: () => {} }}
          actions={actions()}
          mine
          title="S1.01-1201"
        />
      </ActionPermissionProvider>,
    );
    expect(screen.queryByRole("button", { name: "Đổi giá" })).toBeNull();
    expect(screen.getByRole("button", { name: /S1\.01-1201/ })).toBeTruthy();
  });
});

describe("khe-thao-tac-dong", () => {
  beforeAll(() => {
    tallGridViewport();
    Element.prototype.getAnimations ??= () => [];
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  });

  const rows: GridRow[] = [
    { id: "a", "Listing.unitNumber": "S1.01-0101" },
    { id: "b", "Listing.unitNumber": "S1.01-0102" },
  ];

  it("one «…» per row in a column pinned last; a row with nothing permitted has none", () => {
    render(
      <ActionPermissionProvider permitted={ownOnly}>
        <DataRegion
          title="Vùng"
          columns={[typedColumn({ field: "Listing.unitNumber", header: "Mã" })]}
          rows={rows}
          rowActions={(row) => ({ actions: actions(), mine: row.id === "a" })}
        />
      </ActionPermissionProvider>,
    );
    expect(document.querySelector(`th[data-pinned="right"], th[data-pinned="end"]`)).not.toBeNull();
    expect(
      document.querySelector('[data-row-actions-for="a"] [data-slot="row-actions"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-row-actions-for="b"] [data-slot="row-actions"]'),
    ).toBeNull();
  });

  // Row DT-11, luật «…» 2 of design/behaviors.md: a place with one or two ordinary actions shows them as buttons.
  it("a grid that names its one or two actions shows each row's as a button, by the same permission", () => {
    const pressed = vi.fn();
    render(
      <ActionPermissionProvider permitted={ownOnly}>
        <DataRegion
          title="Vùng"
          columns={[typedColumn({ field: "Listing.unitNumber", header: "Mã" })]}
          rows={rows}
          rowActions={(row) => ({
            actions: [
              { action: "updateListing", label: "Nối thử", onSelect: () => pressed(row.id) },
            ],
            mine: row.id === "a",
          })}
          directActions={["Nối thử", "Gỡ thử"]}
        />
      </ActionPermissionProvider>,
    );
    const button = document.querySelector<HTMLElement>('[data-row-actions-for="a"] button')!;
    expect(button.textContent).toBe("Nối thử");
    expect(button.getAttribute("aria-label")).toBe("Nối thử S1.01-0101");
    expect(button.getAttribute("aria-haspopup")).toBeNull();
    fireEvent.click(button);
    expect(pressed.mock.calls).toEqual([["a"]]);
    expect(document.querySelector('[data-row-actions-for="b"] button')).toBeNull();
  });

  it("a named button's column is as wide as the longest words, with room for the padding and no more", () => {
    expect(rowActionsCh(["Nối thử", "Gỡ"])).toBe(11);
  });

  it("a grid that names none measures and draws its «…» as before", () => {
    expect(rowActionsCh()).toBe(6);
    // The four sums at the numbers of 1440 and 360, worked out by hand with the «…» at 6 ch.
    expect(columnRoomCh(120, 8, 8, 4, true)).toBe(109);
    expect(columnRoomCh(120, 8, 8, 4, false)).toBe(115);
    expect(minimumGridCh(4, 80, true)).toBe(91);
    expect(frozenFirstColumnCapCh(40, 4, 9)).toBe(18);
    render(
      <ActionPermissionProvider permitted={ownOnly}>
        <DataRegion
          title="Vùng"
          columns={[typedColumn({ field: "Listing.unitNumber", header: "Mã" })]}
          rows={rows}
          rowActions={(row) => ({
            actions: [{ action: "updateListing", label: "Nối thử", onSelect: () => {} }],
            mine: row.id === "a",
          })}
        />
      </ActionPermissionProvider>,
    );
    const button = document.querySelector<HTMLElement>('[data-row-actions-for="a"] button')!;
    expect(button.getAttribute("aria-haspopup")).toBe("menu");
    expect(button.textContent).toBe("");
  });

  it("without rowActions the grid has no actions column", () => {
    render(
      <DataRegion
        title="Vùng"
        columns={[typedColumn({ field: "Listing.unitNumber", header: "Mã" })]}
        rows={rows}
      />,
    );
    expect(document.querySelector("[data-row-actions-for]")).toBeNull();
  });
});
