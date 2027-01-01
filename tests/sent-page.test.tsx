// The Sent page itself (roadmap row 6, E6): the state it hands the list in each environment, and what it lists — measured on
// the page function, not only on the pure reader it calls. Since row ZL-8 (AC-7) the list is what went to buyers from the
// brokerage's own Zalo: a real company reads the messaging module's server door, and the sample company, where no database is,
// has made-up messages. Here the database, the session and the door are stand-ins: `db` says whether a database is configured
// (production always has one), `read` what the door answers.
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  on: false,
  roles: ["BuyerAgent"] as string[],
  read: [] as unknown,
}));
vi.mock("server-only", () => ({}));
vi.mock("../src/modules/identity/server", async (orig) => ({
  ...(await orig<object>()),
  databaseConfigured: () => db.on,
  currentSession: async () => ({ roles: db.roles }),
}));
vi.mock("../src/modules/messaging/server", () => ({ mySentUnits: async () => db.read }));
vi.mock("../src/app/(app)/inventory-source", async (orig) => ({
  ...(await orig<object>()),
  inventorySource: async () => ({
    kind: "ready",
    data: { current: [], earlier: [], listingUnits: [], units: [], keepers: {} },
    live: db.on,
  }),
}));

import Page from "../src/app/(app)/sent/page";
import { PageHeader } from "../src/components/templates/page-header";
import { sampleUnits } from "../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../src/modules/listings";
import { SessionRoles } from "../src/modules/identity/ui";
import type { SentRecord, SentRow } from "../src/modules/messaging/sent";
import { SentScreen } from "../src/modules/messaging/ui";

afterEach(() => {
  vi.unstubAllEnvs();
  db.on = false;
  db.roles = ["BuyerAgent"];
  db.read = [];
});

type ListProps = {
  rows: readonly SentRow[] | null;
  asked?: string;
  sample?: readonly SentRecord[];
  headAction?: unknown;
};
type PageFn = (props: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>;
const THE_PAGE = Page as unknown as PageFn;
const REAL: SentRow = {
  ...{ entryId: "e1", conversationId: "talk", contactId: "m", buyer: "[Tên] M", sender: "[Tên] K" },
  ...{ sentAt: "2026-12-24T09:30:00+07:00", units: 3, outcome: "delivered" },
};

/** What the page draws: a page state by its kind, or the list. */
async function drawn(page: PageFn, query: Record<string, string>) {
  const whole = await page({ searchParams: Promise.resolve(query) });
  // On the sample company the role that is stood in for goes round the screen, for the buttons inside it.
  const standIn = whole.type === SessionRoles;
  const tree = standIn ? (whole.props as { children: ReactElement }).children : whole;
  const children = (tree.props as { children?: ReactElement[] }).children;
  const head = children?.find((child) => child.type === PageHeader);
  return {
    kind: (tree.props as { kind?: string }).kind,
    standIn: standIn ? (whole.props as { roles: readonly string[] }).roles : null,
    list: children?.find((child) => child.type === SentScreen)?.props as ListProps | undefined,
    action: (head?.props as { action?: ReactElement<{ size?: string }> } | undefined)?.action,
  };
}

/** Opens the page with `?state=<param>` in one environment; production always runs on a database. */
async function stateIn(page: PageFn, param: string, env: string, on = false): Promise<string> {
  vi.stubEnv("NODE_ENV", env);
  db.on = env === "production" || on;
  db.read = [REAL];
  const { kind, list } = await drawn(page, { state: param });
  if (kind) return kind;
  if (!list) throw new Error("page has no list");
  if (list.asked && list.asked !== "ready") return list.asked;
  if (list.rows === null) return "error";
  return list.rows.length === 0 ? "empty" : "ready";
}

// Written ahead: 5 parameters × 2 environments = 10 cells.
const MATRIX: [string, string, string][] = [
  ["loading", "production", "ready"],
  ["empty", "production", "ready"],
  ["error", "production", "ready"],
  ["partial", "production", "ready"],
  ["forbidden", "production", "ready"],
  ["loading", "development", "loading"],
  ["empty", "development", "empty"],
  ["error", "development", "error"],
  ["partial", "development", "partial"],
  ["forbidden", "development", "forbidden"],
];

const MESSAGE_5 = "4d415500-0011-4000-8000-000000000005";

async function checkPage(page: PageFn): Promise<void> {
  for (const [param, env, want] of MATRIX) {
    const state = await stateIn(page, param, env);
    if (state !== want)
      throw new Error(
        env === "production"
          ? `page honours state in production: ${param}`
          : `page state ${param}: ${state}`,
      );
  }
  // Signed in off production: the register-driven suite opens the same states on a database (tests/e2e-db/screens.spec.ts).
  for (const [param, env, want] of MATRIX) {
    if (env === "production") continue;
    const state = await stateIn(page, param, env, true);
    if (state !== want) throw new Error(`page state on a database ${param}: ${state}`);
  }
  vi.stubEnv("NODE_ENV", "development");
  db.on = false;
  const { list } = await drawn(page, {});
  if (list?.rows?.length !== 14) throw new Error(`page rows: ${list?.rows?.length}`);
  // The units of message 5, looked up from the source records: real units of the sample company, one for each number.
  const { listings } = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: sampleUnits() });
  const codeOf = new Map(listings.map((l) => [l.id, l.unitNumber]));
  const row = list.rows.find((r) => r.entryId === MESSAGE_5);
  const opened = list.sample?.find((r) => r.entryId === MESSAGE_5);
  const right =
    row &&
    opened?.cards.length === row.units &&
    opened.cards.every((c, i) => c.position === i + 1 && c.code === codeOf.get(c.listingId));
  if (!right) throw new Error(`page units of message: ${MESSAGE_5}`);
}

describe("sent page (E6)", () => {
  it("hands the list the asked state only outside production, and each message's units", async () => {
    expect(MATRIX.length).toBe(10);
    await expect(checkPage(THE_PAGE)).resolves.toBeUndefined();
  });

  it("fails when the page reads the parameter whatever the environment", async () => {
    // The page that ignores the environment for an error, the state a real user must never be shown by accident.
    const blind: PageFn = async (props) => {
      if ((await props.searchParams)["state"] === "error") db.read = null;
      return THE_PAGE(props);
    };
    await expect(checkPage(blind)).rejects.toThrow("page honours state in production: error");
  });

  it("fails when the page reads the parameter on the sample company only", async () => {
    const half: PageFn = async (props) =>
      THE_PAGE(db.on ? { searchParams: Promise.resolve({}) } : props);
    await expect(checkPage(half)).rejects.toThrow("page state on a database loading: ready");
  });

  it("fails when the page opens another message's units", async () => {
    const swapped: PageFn = async (props) => {
      const tree = await THE_PAGE(props);
      const children = (tree.props as { children?: ReactElement[] }).children?.map((child) => {
        if (child.type !== SentScreen) return child;
        const p = child.props as ListProps;
        const cards = p.sample?.find((r) => r.entryId !== MESSAGE_5)?.cards ?? [];
        const sample = p.sample?.map((r) => (r.entryId === MESSAGE_5 ? { ...r, cards } : r));
        return { ...child, props: { ...p, sample } };
      });
      return { ...tree, props: { ...(tree.props as object), children } } as ReactElement;
    };
    await expect(checkPage(swapped)).rejects.toThrow(`page units of message: ${MESSAGE_5}`);
  });
});

// Row 16 (gui-link) E5, E8: Sent of a real company reads the door, never the sample; the role decides «Gửi căn».
describe("sent page of a real company (gui-link E5, E8)", () => {
  /** The page as a real company, with `read` as the door's answer and `roles` as the session's. */
  async function realPage(page: PageFn, read: unknown, roles: string[] = ["BuyerAgent"]) {
    vi.stubEnv("NODE_ENV", "development");
    db.on = true;
    db.read = read;
    db.roles = roles;
    return drawn(page, {});
  }

  /** What is wrong with a real company's Sent: sample messages, or rows the door did not give. */
  async function realProblems(page: PageFn): Promise<string[]> {
    const { list } = await realPage(page, [REAL]);
    if (list?.sample || list?.rows?.some((r) => r.entryId.startsWith("4d415500-")))
      return ["real company shows sample messages"];
    const shown = list?.rows?.map((r) => r.entryId).join();
    return shown === REAL.entryId ? [] : [`real company rows: ${shown}`];
  }

  it("shows what the door gives, and nothing of the sample", async () => {
    expect(await realProblems(THE_PAGE)).toEqual([]);
  });

  it("break: a page that reads the sample for every company is named", async () => {
    const sampleForAll: PageFn = async (props) => {
      db.on = false;
      return THE_PAGE(props);
    };
    expect(await realProblems(sampleForAll)).toEqual(["real company shows sample messages"]);
  });

  it.each([["CompanyAdmin"], ["ListAgent"]])(
    "%s, whom the door refuses, sees «not allowed», with no list",
    async (role) => {
      const { kind, list } = await realPage(THE_PAGE, "denied", [role]);
      expect([kind, list]).toEqual(["forbidden", undefined]);
    },
  );

  it("a read that fails is said to have failed, never an empty list", async () => {
    const { list } = await realPage(THE_PAGE, null);
    expect(list?.rows).toBeNull();
  });

  it("«Gửi căn» shows to whoever sends, and not to one who does not", async () => {
    expect((await realPage(THE_PAGE, [], ["BuyerAgent"])).action).toBeDefined();
    expect((await realPage(THE_PAGE, [], ["TeamLead"])).action).toBeDefined();
    db.on = false;
    expect((await drawn(THE_PAGE, { role: "CompanyAdmin" })).action).toBeUndefined();
  });

  it("a role that neither lists nor sends is refused on the sample company too, whatever state is asked for", async () => {
    vi.stubEnv("NODE_ENV", "development");
    db.on = false;
    const seen = async (role: string, state: string) => {
      const { kind, list } = await drawn(THE_PAGE, { role, state });
      return [kind, list?.rows?.length];
    };
    for (const state of ["", "error"])
      expect(await seen("CompanyAdmin", state)).toEqual(["forbidden", undefined]);
    for (const role of ["ListAgent", "BuyerAgent", "TeamLead"])
      expect(await seen(role, ""), role).toEqual([undefined, 14]);
  });

  it("the role stood in for on the sample company reaches the buttons inside; a real company's is the session's alone", async () => {
    expect((await drawn(THE_PAGE, { role: "BuyerAgent" })).standIn).toEqual(["BuyerAgent"]);
    expect((await drawn(THE_PAGE, {})).standIn).toBeNull();
    expect((await realPage(THE_PAGE, [REAL], ["TeamLead"])).standIn).toBeNull();
  });
});

// Row BH-7, AC-6: in full screen the page head is gone, so the grid holds the same button, decided by the same condition.
describe("«Gửi căn» of the page head and of the list", () => {
  async function headButtons(role: string) {
    db.on = true;
    db.roles = [role];
    db.read = [REAL];
    const { action, list } = await drawn(THE_PAGE, {});
    if (!list) throw new Error("page has no list");
    return { page: action, list: list.headAction };
  }
  function checkSame({ page, list }: { page: unknown; list: unknown }): void {
    if (page !== list) throw new Error("/sent: no head action in full screen");
  }

  it("a role that sends has the one button in both places, at the size of the other screens", async () => {
    const buttons = await headButtons("BuyerAgent");
    checkSame(buttons);
    expect(buttons.page?.props.size).toBe("sm");
  });

  it("a role that does not send has it in neither", async () => {
    const buttons = await headButtons("CompanyAdmin");
    checkSame(buttons);
    expect(buttons.list).toBeUndefined();
  });

  it("break: a list that is not given the button is caught", async () => {
    const { page } = await headButtons("BuyerAgent");
    expect(() => checkSame({ page, list: undefined })).toThrow(
      "/sent: no head action in full screen",
    );
  });
});
