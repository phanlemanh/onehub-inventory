// @vitest-environment jsdom
// Row 15 (anh-va-san-sang-ban), AC-8 on the record's ready-to-list slot, drawn by the frame's own pieces: a listing that
// lacks parts writes nothing and shows «… còn thiếu» with exactly the parts readyToList names, each a link; a ready one
// writes the one move to Active; another listing drops the previous list; own scope sees the button only on the unit one
// keeps or one nobody keeps.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import {
  DetailsEditProvider,
  type DetailsEditApi,
} from "@/modules/listings/ui/listing-details-edit";
import { PhotoDoorProvider } from "@/modules/listings/ui/photo-door";
import { useReadyAction } from "@/modules/listings/ui/record-parts/ready";
import type { RecordPartProps } from "@/modules/listings/ui/record-parts/types";
import { RecordSlotAction, RecordSlotMissing } from "@/modules/listings/ui/record-slot-action";

afterEach(() => cleanup());

/** The words the inventory page passes, read with label() like the page does. */
const WORDS = {
  section: label("UnitPhoto"),
  cover: label("CoverPhoto"),
  sendable: label("PhotoDrawerSendable"),
  internal: label("PhotoDrawerInternal"),
  action: label("Action"),
  ready: label("ReadyToList"),
  readyLease: label("ReadyToList", { transaction: "lease" }),
  parts: {
    ListPrice: label("ListPrice"),
    FeeInclusion: label("FeeInclusion"),
    LegalStatus: label("LegalStatus"),
    OccupantType: label("OccupantType"),
  },
};

const listing = (over: Partial<Listing> = {}) =>
  ({
    id: "l-1",
    version: 1,
    standardStatus: "Incomplete",
    listPrice: 4_650_000_000,
    feeInclusion: "Included",
    legalStatus: "Sổ hồng",
    occupantType: "Vacant",
    ...over,
  }) as Listing;

function draw(saved: Listing, props: Partial<RecordPartProps> = {}, ownScope = false) {
  const write = vi.fn<DetailsEditApi["write"]>(async () => "saved");
  const api: DetailsEditApi = { write, saved: () => saved, changed: () => {}, tick: 0 };
  const part = {
    listing: { id: saved.id, standardStatus: saved.standardStatus },
    open: true,
    isNewest: true,
    ...props,
  } as unknown as RecordPartProps;
  const picked: string[] = [];
  const view = render(
    <ActionPermissionProvider permitted={(_a, mine) => !ownScope || mine}>
      <PhotoDoorProvider live={false} words={WORDS}>
        <DetailsEditProvider api={api}>
          <RecordSlotAction slot="record-ready" use={useReadyAction} props={part} />
          <RecordSlotMissing
            slot="record-ready-missing"
            use={useReadyAction}
            props={part}
            onPick={(k) => picked.push(k)}
          />
        </DetailsEditProvider>
      </PhotoDoorProvider>
    </ActionPermissionProvider>,
  );
  return { write, picked, view, part };
}

describe("san-sang-ban (the record's button)", () => {
  it("lacking parts, writes nothing and names them under the button, each taking the person to its line", () => {
    const { write, picked } = draw(listing({ feeInclusion: undefined, legalStatus: undefined }));
    fireEvent.click(screen.getByRole("button", { name: "Sẵn sàng bán" }));
    expect(write).not.toHaveBeenCalled();
    const line = document.querySelector('[data-slot="record-ready-missing"]');
    expect(line?.textContent, "san-sang-ban: Còn thiếu sai điều").toBe(
      "Sẵn sàng bán còn thiếu: Điều kiện phí, Pháp lý",
    );
    fireEvent.click(screen.getByRole("button", { name: "Pháp lý" }));
    expect(picked).toEqual(["legalStatus"]);
  });

  it("ready, writes exactly one move to Active and shows no missing line", () => {
    const { write } = draw(listing());
    fireEvent.click(screen.getByRole("button", { name: "Sẵn sàng bán" }));
    expect(write).toHaveBeenCalledTimes(1);
    expect(write.mock.calls[0]![1]).toEqual({ field: "standardStatus", standardStatus: "Active" });
    expect(document.querySelector('[data-slot="record-ready-missing"]')).toBeNull();
  });

  it("drops the previous listing's missing line when another listing shows", () => {
    const { view, part } = draw(listing({ id: "l-1", legalStatus: undefined }));
    fireEvent.click(screen.getByRole("button", { name: "Sẵn sàng bán" }));
    expect(document.querySelector('[data-slot="record-ready-missing"]')).not.toBeNull();
    const other = {
      ...part,
      listing: { id: "l-2", standardStatus: "Incomplete" },
    } as RecordPartProps;
    view.rerender(
      <ActionPermissionProvider permitted={() => true}>
        <PhotoDoorProvider live={false} words={WORDS}>
          <DetailsEditProvider
            api={{
              write: vi.fn(),
              saved: () => listing({ id: "l-2" }),
              changed: () => {},
              tick: 1,
            }}
          >
            <RecordSlotMissing
              slot="record-ready-missing"
              use={useReadyAction}
              props={other}
              onPick={() => {}}
            />
          </DetailsEditProvider>
        </PhotoDoorProvider>
      </ActionPermissionProvider>,
    );
    expect(document.querySelector('[data-slot="record-ready-missing"]')).toBeNull();
  });

  it("own scope sees the button on the unit one keeps or nobody keeps, not on another's", () => {
    draw(listing(), { keeper: { kind: "viewer" } }, true);
    expect(screen.queryByRole("button", { name: "Sẵn sàng bán" })).not.toBeNull();
    cleanup();
    draw(listing(), { keeper: null }, true);
    expect(screen.queryByRole("button", { name: "Sẵn sàng bán" })).not.toBeNull();
    cleanup();
    draw(listing(), { keeper: { kind: "other", name: "[Tên]" } }, true);
    expect(screen.queryByRole("button", { name: "Sẵn sàng bán" })).toBeNull();
  });

  it("leaves no trace, button or list, on a listing not in a state that has the button, or without the grid's write", () => {
    const { view } = draw(listing({ standardStatus: "Pending" }));
    expect(view.container.innerHTML).toBe("");
    cleanup();
    const part = {
      listing: { id: "l-1", standardStatus: "Incomplete" },
      open: true,
      isNewest: true,
    } as unknown as RecordPartProps;
    const { container } = render(
      <ActionPermissionProvider permitted={() => true}>
        <RecordSlotAction slot="record-ready" use={useReadyAction} props={part} />
        <RecordSlotMissing
          slot="record-ready-missing"
          use={useReadyAction}
          props={part}
          onPick={() => {}}
        />
      </ActionPermissionProvider>,
    );
    expect(container.innerHTML).toBe("");
  });

  it("goes once the grid has saved the move to Active, though the record still holds the status the page read", () => {
    const { container } = render(
      <ActionPermissionProvider permitted={() => true}>
        <PhotoDoorProvider live={false} words={WORDS}>
          <DetailsEditProvider
            api={{
              write: vi.fn(),
              saved: () => listing({ standardStatus: "Active" }),
              changed: () => {},
              tick: 1,
            }}
          >
            <RecordSlotAction
              slot="record-ready"
              use={useReadyAction}
              props={
                {
                  listing: { id: "l-1", standardStatus: "Incomplete" },
                  open: true,
                  isNewest: true,
                } as unknown as RecordPartProps
              }
            />
          </DetailsEditProvider>
        </PhotoDoorProvider>
      </ActionPermissionProvider>,
    );
    expect(container.innerHTML, "san-sang-ban: nút còn sau khi đã Đang bán").toBe("");
  });

  it("is not offered on a listing that is already Active, closed, or not the newest", () => {
    draw(listing({ standardStatus: "Active" }));
    expect(screen.queryByRole("button", { name: "Sẵn sàng bán" })).toBeNull();
    cleanup();
    draw(listing(), { isNewest: false });
    expect(screen.queryByRole("button", { name: "Sẵn sàng bán" })).toBeNull();
  });
});
