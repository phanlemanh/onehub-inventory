// @vitest-environment jsdom
// Row 18d (nhan-can-va-doi-nguoi-giu, AC-1, AC-2): the claim button at the foot of an unkept unit, without a browser or a
// database — who gets the button, what one press sends, and the sentence each answer leaves. In a browser over a real
// database: tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts (nhan-can-tren-man, nhan-can-tre).
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { actionVisibility } from "@/modules/identity/permissions";
import { SessionRoles } from "@/modules/identity/ui";

import { AskListAgent } from "../ask-list-agent";
import { unkeptFoot } from "../listing-record";
import { type ClaimOutcome, ClaimFooter, UnkeptFoot, claimOverHttp, claimWords } from "./claim";
import { KEEPER_COPY } from "./keeper-copy";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
const notifyResult = vi.fn();
vi.mock("@/components/templates/notify", () => ({
  notifyResult: (n: unknown) => notifyResult(n),
}));

const WORDS = {
  unit: label("Unit"),
  listAgent: label("ListAgent"),
  ask: label("AskListAgent"),
} as never;
const X = "55555555-5555-4555-8555-555555555555";

function asRoles(roles: readonly Role[], ui: React.ReactElement) {
  return render(
    <ActionPermissionProvider
      permitted={(action, mine) => actionVisibility(roles, action, mine) === "show"}
    >
      <SessionRoles roles={roles}>{ui}</SessionRoles>
    </ActionPermissionProvider>,
  );
}

const foot = (roles: readonly Role[], status = "Active") =>
  asRoles(
    roles,
    status === "Active" ? (
      <UnkeptFoot listingId={X} unit="A-12.05" fallback={ask(status)} />
    ) : (
      ask(status)
    ),
  );
const ask = (status: string) => (
  <AskListAgent
    listing={{ id: X, unitNumber: "A-12.05", buildingName: "[Tên] toà", status: status as never }}
    keeper={null}
    words={WORDS}
  />
);
const claimButton = () => screen.queryByRole("button", { name: KEEPER_COPY.claim() });

beforeEach(() => {
  refresh.mockReset();
  notifyResult.mockReset();
});
afterEach(cleanup);

describe("who gets the claim button", () => {
  it("a list agent on an open unit nobody keeps gets the button and no quiet line", () => {
    foot(["ListAgent"]);
    expect(claimButton()).not.toBeNull();
    expect(document.querySelector('[data-slot="ask-locked-reason"]')).toBeNull();
  });

  it("every other role keeps the quiet line and no button", () => {
    for (const role of ["BuyerAgent", "TeamLead", "CompanyAdmin"] as const) {
      cleanup();
      foot([role]);
      expect(claimButton(), role).toBeNull();
      expect(document.querySelector('[data-slot="ask-locked-reason"]'), role).not.toBeNull();
    }
  });

  it("a sold or withdrawn unit, or one someone keeps, keeps the ask foot, even for a list agent", () => {
    const view = (status: string) => ({ id: X, unitNumber: "A-12.05", status });
    for (const status of ["Closed", "Withdrawn"]) {
      cleanup();
      asRoles(["ListAgent"], <>{unkeptFoot(view(status), null, ask(status))}</>);
      expect(claimButton(), status).toBeNull();
      expect(document.querySelector('[data-slot="ask-locked-reason"]'), status).not.toBeNull();
    }
    cleanup();
    asRoles(
      ["ListAgent"],
      <>{unkeptFoot(view("Active"), { kind: "other", name: "[Tên] Q" }, ask("Active"))}</>,
    );
    expect(claimButton()).toBeNull();
  });

  it("control: the record's chooser on an open unit nobody keeps gives a list agent the button", () => {
    asRoles(
      ["ListAgent"],
      <>{unkeptFoot({ id: X, unitNumber: "A-12.05", status: "Active" }, null, ask("Active"))}</>,
    );
    expect(claimButton()).not.toBeNull();
  });
});

describe("one press", () => {
  it("sends once, reads «Đang lưu…» while it waits, then says it and reads the page again", async () => {
    let release!: (o: ClaimOutcome) => void;
    const claim = vi.fn(() => new Promise<ClaimOutcome>((r) => (release = r)));
    asRoles(["ListAgent"], <ClaimFooter listingId={X} unit="A-12.05" claim={claim} />);
    fireEvent.click(claimButton()!);
    const waiting = screen.getByRole("button", { name: KEEPER_COPY.saving });
    expect((waiting as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(waiting);
    release({ kind: "ok" });
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(claim).toHaveBeenCalledTimes(1);
    expect(claim).toHaveBeenCalledWith(X);
    expect(notifyResult).toHaveBeenCalledWith({ message: "Đã nhận căn A-12.05." });
  });

  it("a unit claimed a moment before says who, and reads the page again", async () => {
    const claim = async (): Promise<ClaimOutcome> => ({ kind: "taken", name: "[Tên] P" });
    asRoles(["ListAgent"], <ClaimFooter listingId={X} unit="A-12.05" claim={claim} />);
    fireEvent.click(claimButton()!);
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(notifyResult).toHaveBeenCalledWith({ message: "A-12.05 vừa được [Tên] P nhận." });
  });

  it("a refusal stays as one line under the button", async () => {
    const claim = async (): Promise<ClaimOutcome> => ({ kind: "offline" });
    asRoles(["ListAgent"], <ClaimFooter listingId={X} unit="A-12.05" claim={claim} />);
    fireEvent.click(claimButton()!);
    expect((await screen.findByRole("alert")).textContent).toBe(KEEPER_COPY.offline);
    expect(notifyResult).not.toHaveBeenCalled();
  });
});

describe("claimOverHttp", () => {
  const answer = (status: number, body: unknown) => async () =>
    new Response(JSON.stringify(body), { status });

  it("posts to the claim door with no body", async () => {
    const send = vi.fn(answer(200, { keeper: null }));
    expect(await claimOverHttp(X, send)).toEqual({ kind: "ok" });
    expect(send).toHaveBeenCalledWith(`/api/v1/listings/${X}/claim`, { method: "POST" });
  });

  it("reads each answer of the door into one outcome", async () => {
    const TABLE: [number, unknown, ClaimOutcome][] = [
      [409, { error: "taken", keeper: { name: "[Tên] Q" } }, { kind: "taken", name: "[Tên] Q" }],
      [409, { error: "closed" }, { kind: "closed" }],
      [404, { error: "not-found" }, { kind: "gone" }],
      [403, { error: "forbidden" }, { kind: "refused" }],
      [401, { error: "unauthenticated" }, { kind: "expired" }],
      [500, { error: "server-error" }, { kind: "failed" }],
    ];
    for (const [status, body, outcome] of TABLE)
      expect([status, await claimOverHttp(X, answer(status, body))]).toEqual([status, outcome]);
  });

  it("a network that throws is offline", async () => {
    expect(
      await claimOverHttp(X, async () => {
        throw new TypeError("down");
      }),
    ).toEqual({ kind: "offline" });
  });
});

describe("claimWords", () => {
  it("names the unit in every sentence that is about it", () => {
    for (const kind of ["ok", "closed", "gone", "failed"] as const)
      expect(claimWords({ kind } as ClaimOutcome, "A-12.05"), kind).toContain("A-12.05");
  });
});
