// The Sent page itself (roadmap row 6, E6): the state it hands the grid in each environment, and the units it lists
// for a link — measured on the page function, not only on the pure reader it calls.
import type { ReactElement, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

// Row 16: the page reads a real company's links through the sharing module's server door when a database is
// configured, and the sample company's made-up links where none is. Here the database, the session and the door are
// stand-ins: `db` says whether a database is configured (production always has one), `read` what the door answers.
const db = vi.hoisted(() => ({
  on: false,
  roles: ["BuyerAgent"] as string[],
  read: { status: "ok", links: [], includes: {} } as unknown,
}));
vi.mock("server-only", () => ({}));
vi.mock("../src/modules/identity/server", async (orig) => ({
  ...(await orig<object>()),
  databaseConfigured: () => db.on,
  currentSession: async () => ({ roles: db.roles }),
}));
vi.mock("../src/modules/sharing/server", () => ({ mySentLinks: async () => db.read }));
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
import type { GridRow } from "../src/components/candidate/data-region";
import { sampleUnits } from "../src/modules/catalog";
import { SAMPLE_COMPANY, buildSampleListings } from "../src/modules/listings";
import { SentGrid, buildSampleShareLinks } from "../src/modules/sharing/ui";

afterEach(() => {
  vi.unstubAllEnvs();
  db.on = false;
  db.roles = ["BuyerAgent"];
  db.read = { status: "ok", links: [], includes: {} };
});

type GridProps = {
  rows: GridRow[];
  state: string;
  unitsByLink: Record<string, readonly string[]>;
};
type PageFn = (props: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>;

/** Where the link in the empty state's words goes; undefined without the sentence. */
const hintHref = (hint: ReactNode) => /href="([^"]*)"/.exec(renderToStaticMarkup(<>{hint}</>))?.[1];

/** Opens the page with `?state=<param>` in one environment and returns the props it gives the Sent grid. */
async function gridProps(page: PageFn, param: string, env: string): Promise<GridProps> {
  vi.stubEnv("NODE_ENV", env);
  // Production always runs on a database: there the page reads the door, which answers the sample's links here.
  db.on = env === "production";
  if (db.on) db.read = { status: "ok", ...sampleLinks() };
  const tree = await page({ searchParams: Promise.resolve({ state: param }) });
  const children = (tree.props as { children: ReactElement[] }).children;
  const grid = children.find((child) => child.type === SentGrid);
  if (!grid) throw new Error("page has no sent grid");
  return grid.props as GridProps;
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

const LINK_5 = "4d415500-0010-4000-8000-000000000005";

/** The sample company's links as the door would answer them. */
function sampleLinks() {
  const { listings } = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: sampleUnits() });
  const { links, includes } = buildSampleShareLinks({
    companyId: SAMPLE_COMPANY.id,
    listingIds: listings.map((l) => l.id),
  });
  return { links, includes: Object.fromEntries(includes) };
}

async function checkPage(page: PageFn): Promise<void> {
  for (const [param, env, want] of MATRIX) {
    const { state } = await gridProps(page, param, env);
    if (state !== want)
      throw new Error(
        env === "production"
          ? `page honours state in production: ${param}`
          : `page state ${param}: ${state}`,
      );
  }
  const { rows, unitsByLink } = await gridProps(page, "", "development");
  if (rows.length !== 14) throw new Error(`page rows: ${rows.length}`);
  // The units of link 5, looked up from the source records: its listings, in order, as unit · building.
  const { listings } = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: sampleUnits() });
  const { includes } = buildSampleShareLinks({
    companyId: SAMPLE_COMPANY.id,
    listingIds: listings.map((l) => l.id),
  });
  const byId = new Map(listings.map((l) => [l.id, l]));
  const want = (includes.get(LINK_5) ?? []).map((id) =>
    [byId.get(id)?.unitNumber, byId.get(id)?.buildingName].filter(Boolean).join(" · "),
  );
  const row = rows.find((r) => r.id === LINK_5);
  const got = unitsByLink[LINK_5] ?? [];
  if (!row || got.length !== row["ShareLink.listingCount"] || got.join("|") !== want.join("|"))
    throw new Error(`page units of link: ${LINK_5}`);
}

describe("sent page (E6)", () => {
  it("hands the grid the asked state only outside production, and each link's units", async () => {
    expect(MATRIX.length).toBe(10);
    await expect(checkPage(Page as unknown as PageFn)).resolves.toBeUndefined();
  });

  it("fails when the page reads the parameter whatever the environment", async () => {
    // The page that ignores the environment for an error, the state a real user must never be shown by accident.
    const blind: PageFn = async (props) => {
      if ((await props.searchParams).state === "error") vi.stubEnv("NODE_ENV", "development");
      return (Page as unknown as PageFn)(props);
    };
    await expect(checkPage(blind)).rejects.toThrow("page honours state in production: error");
  });

  it("fails when the page lists another link's units", async () => {
    const swapped: PageFn = async (props) => {
      const tree = await (Page as unknown as PageFn)(props);
      const children = (tree.props as { children: ReactElement[] }).children.map((child) => {
        if (child.type !== SentGrid) return child;
        const p = child.props as GridProps;
        const other = Object.values(p.unitsByLink)[0] ?? [];
        return { ...child, props: { ...p, unitsByLink: { ...p.unitsByLink, [LINK_5]: other } } };
      });
      return { ...tree, props: { ...(tree.props as object), children } } as ReactElement;
    };
    await expect(checkPage(swapped)).rejects.toThrow(`page units of link: ${LINK_5}`);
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
    return page({ searchParams: Promise.resolve({}) });
  }

  /** What is wrong with a real company's Sent: sample rows, or rows the door did not give. */
  async function realProblems(page: PageFn): Promise<string[]> {
    const tree = await realPage(page, { status: "ok", links: [], includes: {} });
    const children = (tree.props as { children: ReactElement[] }).children;
    const grid = children.find((child) => child.type === SentGrid);
    const rows = (grid?.props as GridProps | undefined)?.rows ?? [];
    const problems: string[] = [];
    if (rows.some((r) => String(r.id).startsWith("4d415500-0010-")))
      problems.push("real company shows sample share links");
    else if (rows.length !== 0) problems.push(`real company rows: ${rows.length}`);
    return problems;
  }

  it("shows the links the door gives, and none of the sample", async () => {
    expect(await realProblems(Page as unknown as PageFn)).toEqual([]);
  });

  it("break: a page that reads the sample for every company is named", async () => {
    const sampleForAll: PageFn = async (props) => {
      db.on = false;
      return (Page as unknown as PageFn)(props);
    };
    expect(await realProblems(sampleForAll)).toEqual(["real company shows sample share links"]);
  });

  it("a role the door refuses sees «not allowed», with no grid", async () => {
    const tree = await realPage(Page as unknown as PageFn, { status: "denied" }, ["CompanyAdmin"]);
    expect((tree.props as { kind?: string }).kind).toBe("forbidden");
  });

  it("a read that fails shows the grid's error state", async () => {
    const tree = await realPage(Page as unknown as PageFn, { status: "error" });
    const grid = (tree.props as { children: ReactElement[] }).children.find(
      (c) => c.type === SentGrid,
    );
    expect((grid?.props as GridProps).state).toBe("error");
  });

  it("«Gửi căn» shows to a role that sends, and not to one that does not", async () => {
    const header = async (roles: string[], sample: boolean) => {
      const tree = sample
        ? await (async () => {
            vi.stubEnv("NODE_ENV", "development");
            db.on = false;
            return (Page as unknown as PageFn)({
              searchParams: Promise.resolve({ role: roles[0]! }),
            });
          })()
        : await realPage(
            Page as unknown as PageFn,
            { status: "ok", links: [], includes: {} },
            roles,
          );
      const [head, grid] = (tree.props as { children: ReactElement[] }).children;
      return {
        action: (head!.props as { action?: unknown }).action !== undefined,
        empty: hintHref((grid!.props as { emptyHint?: ReactNode }).emptyHint),
      };
    };
    expect(await header(["BuyerAgent"], false)).toEqual({ action: true, empty: "/inventory" });
    expect(await header(["TeamLead"], false)).toEqual({ action: true, empty: "/inventory" });
    expect(await header(["CompanyAdmin"], true)).toEqual({ action: false, empty: undefined });
  });
});

// Row BH-7, AC-6: in full screen the page head is gone, so the grid holds the same button, decided by the same condition.
describe("«Gửi căn» of the page head and of the grid", () => {
  type Headed = { action?: ReactElement<{ size?: string }>; headAction?: ReactElement };

  async function headButtons(role: string): Promise<{ page: Headed["action"]; grid: unknown }> {
    db.on = true;
    db.roles = [role];
    db.read = { status: "ok", ...sampleLinks() };
    const tree = await (Page as unknown as PageFn)({ searchParams: Promise.resolve({}) });
    const children = (tree.props as { children: ReactElement<Headed>[] }).children;
    const grid = children.find((child) => child.type === SentGrid)!;
    const head = children.find((child) => child.type === PageHeader)!;
    return { page: head.props.action, grid: grid.props.headAction };
  }
  function checkSame({ page, grid }: { page: unknown; grid: unknown }): void {
    if (page !== grid) throw new Error("/sent: no head action in full screen");
  }

  it("a role that sends has the one button in both places, at the size of the other screens", async () => {
    const buttons = await headButtons("BuyerAgent");
    checkSame(buttons);
    expect(buttons.page?.props.size).toBe("sm");
  });

  it("a role that does not send has it in neither", async () => {
    const buttons = await headButtons("CompanyAdmin");
    checkSame(buttons);
    expect(buttons.grid).toBeUndefined();
  });

  it("break: a grid that is not given the button is caught", async () => {
    const { page } = await headButtons("BuyerAgent");
    expect(() => checkSame({ page, grid: undefined })).toThrow(
      "/sent: no head action in full screen",
    );
  });
});
