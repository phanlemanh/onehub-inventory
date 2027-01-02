// @vitest-environment jsdom
// The company layer screen's address and its parts (english-route-names, AC-1, AC-2 and AC-3): `?part=` names a part by
// the API's own name, anything else opens the first part, the old `?phan=` is not read; the second column links the six
// parts in their order; a session the permission table denies readCompanyLayer sees the shared «not allowed» block.
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NAV } from "@/app/(app)/nav";
import { label } from "@/modules/company-config";
import { layerPartFrom, PART_TITLE } from "@/modules/company-config/ui";
import { settingsPartHref } from "@/app/(app)/settings/routes";
import { FRAME_COPY } from "@/components/templates/frame-copy";

describe("doc-phan", () => {
  // Written before the code: the query a request carries → the part the screen opens.
  const CASES: [string, Record<string, string | string[] | undefined>, string][] = [
    ["labels", { part: "labels" }, "labels"],
    ["fields", { part: "fields" }, "fields"],
    ["aliases", { part: "aliases" }, "aliases"],
    ["pending-units", { part: "pending-units" }, "pending-units"],
    ["pending-projects", { part: "pending-projects" }, "pending-projects"],
    ["templates", { part: "templates" }, "templates"],
    ["fee-schedule", { part: "fee-schedule" }, "fee-schedule"],
    ["absent", {}, "labels"],
    ["unknown", { part: "xyz" }, "labels"],
    ["?phan=can-cho", { phan: "can-cho" }, "labels"],
  ];
  it.each(CASES)("doc-phan: %s", (name, query, part) => {
    expect(layerPartFrom(query), `doc-phan: ${name}`).toBe(part);
  });
  it("doc-phan: ten cases", () => expect(CASES).toHaveLength(10));
  it("doc-phan: a repeated ?part= keeps its first value", () => {
    expect(layerPartFrom({ part: ["templates", "fields"] })).toBe("templates");
  });
});

describe("cot-hai", () => {
  // Row IA-1: the six parts left the company layer's rail entry for the company's group of the settings entry, each at
  // its own address under /settings; the members open the group, gated by their own action.
  const entry = NAV.find((i) => i.href === "/settings");
  const items = entry?.sections?.at(-1)?.items ?? [];
  const WRITTEN = [
    ["/settings/labels", "labels"],
    ["/settings/fields", "fields"],
    ["/settings/aliases", "aliases"],
    ["/settings/pending-units", "pending-units"],
    ["/settings/pending-projects", "pending-projects"],
    ["/settings/templates", "templates"],
    ["/settings/fee-schedule", "fee-schedule"],
  ] as const;

  it("cot-hai: no rail entry is /company-layer; each part is gated by readCompanyLayer", () => {
    expect(NAV.some((i) => i.href === "/company-layer")).toBe(false);
    // Row 19a: the permission table and the admin log sit after the members, outside the company layer's parts; row
    // 18a puts the handover right after the members.
    const notParts = [
      "/settings/members",
      "/settings/handover",
      "/settings/roles",
      "/settings/admin-log",
      "/settings/zalo",
    ];
    const parts = items.filter(
      (i) => i.href.startsWith("/settings/") && !notParts.includes(i.href),
    );
    expect(parts.map((i) => i.action)).toEqual(WRITTEN.map(() => "readCompanyLayer"));
  });
  // VP10-4 (AC-2): the import screen sits right above the import templates, gated by its own action; the seven parts keep
  // their order around it.
  it("cot-hai: seven parts, in order, each at its address and titled by the label table, and the import screen above templates", () => {
    const parts = items.filter(
      (i) =>
        ![
          "/nhap-tep",
          "/settings/members",
          "/settings/handover",
          "/settings/roles",
          "/settings/admin-log",
          "/settings/zalo",
        ].includes(i.href),
    );
    expect(parts).toHaveLength(7);
    expect(parts.map((i) => i.href)).toEqual(WRITTEN.map(([href]) => href));
    expect(parts.map((i) => i.title)).toEqual(WRITTEN.map(([, part]) => label(PART_TITLE[part])));
    expect(items.map((i) => i.href)).toEqual([
      "/settings/members",
      "/settings/handover",
      "/settings/roles",
      "/settings/admin-log",
      "/settings/zalo",
      "/settings/labels",
      "/settings/fields",
      "/settings/aliases",
      "/settings/pending-units",
      "/settings/pending-projects",
      "/nhap-tep",
      "/settings/templates",
      "/settings/fee-schedule",
    ]);
    expect(items[10]).toMatchObject({ title: label("ImportScreen"), action: "importListings" });
  });
  it("cot-hai: the address helper agrees with the written list", () => {
    for (const [href, part] of WRITTEN) expect(settingsPartHref(part)).toBe(href);
  });
});

describe("vai-khong-quyen", () => {
  // Every role of ontology/actions.yaml holds readCompanyLayer and a member keeps at least one role, so no real session
  // reaches this branch in the browser (decisions.jsonl d-…-26); the page is rendered here as the server renders it,
  // with the permission door answering «no scope» — and, as control, answering a scope.
  afterEach(() => {
    cleanup();
    vi.doUnmock("@/modules/identity");
    vi.resetModules();
  });

  async function draw(allowed: boolean) {
    vi.resetModules();
    vi.doMock("server-only", () => ({}));
    vi.doMock("next/navigation", () => ({
      redirect: () => {
        throw new Error("redirect");
      },
    }));
    vi.doMock("@/modules/identity/server", () => ({
      currentSession: async () => ({
        userId: "u",
        name: "[Tên]",
        email: "nguoi@example.test",
        company: { id: "c", name: "[MAU]" },
        companies: [{ id: "c", name: "[MAU]" }],
        roles: ["ListAgent"],
      }),
    }));
    vi.doMock("@/modules/identity", async (actual) => ({
      ...(await actual<typeof import("@/modules/identity")>()),
      allowedScope: () => (allowed ? "company" : null),
    }));
    vi.doMock("@/modules/company-config/server", () => ({ LABELABLE_CONCEPTS: [] }));
    vi.doMock("@/modules/company-config/ui", async (actual) => ({
      ...(await actual<typeof import("@/modules/company-config/ui")>()),
      AddressedLayerScreen: ({ part }: { part: string }) =>
        createElement("div", { "data-layer-part": part }),
      FeePart: () => createElement("div", { "data-layer-part": "fee-schedule" }),
    }));
    // Row IA-1: the company layer's parts live at /settings/<part>, rewritten to this one page with ?part=.
    const { default: Page } = await import("@/app/(app)/settings/company-layer/page");
    return render(await Page({ searchParams: Promise.resolve({}) })).container;
  }

  it("vai-khong-quyen: no readCompanyLayer → the shared «not allowed» block, no part", async () => {
    const c = await draw(false);
    expect(
      c.querySelector('[data-slot="page-state"]')?.getAttribute("data-kind"),
      "vai-khong-quyen: khoi",
    ).toBe("forbidden");
    expect(c.querySelector("h1")?.textContent, "vai-khong-quyen: tieu de").toBe(
      FRAME_COPY.forbidden.title,
    );
    expect(c.querySelector("[data-layer-part]"), "vai-khong-quyen: van ve phan").toBeNull();
  });
  it("vai-khong-quyen: control — with readCompanyLayer the page draws the labels part", async () => {
    const c = await draw(true);
    expect(c.querySelector('[data-slot="page-state"]')).toBeNull();
    expect(c.querySelector("[data-layer-part]")?.getAttribute("data-layer-part")).toBe("labels");
  });
});
