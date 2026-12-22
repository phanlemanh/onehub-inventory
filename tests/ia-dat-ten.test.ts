// The naming rules of design/ia.md (row IA-1, the owner 2026-12-07), held on the App Shell's real entry list, the
// screen register and the frame's words:
//   T-1 — every rail entry and every place of the settings entry is a concept of the label table, at most 17 characters.
//   T-2 — the settings entry's groups are headed by fixed words of the label table, never by a person's or a company's name.
//   T-3 — every place of the settings entry heads «Cài đặt › <place>»: the register names the entry, the tab names the place.
//   T-4 — the place «Giao diện» and the row that chooses the colour mode have different names.
//   T-5 — the settings entry has one name on the rail and in the account menu's shortcut.
// Each rule has a break case on a copy of the real data that must fail with its pinned message.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { NAV, navFor } from "../src/app/(app)/nav";
import { metadata as appearanceMeta } from "../src/app/(app)/settings/appearance/page";
import { generateMetadata as layerMeta } from "../src/app/(app)/settings/company-layer/page";
import { metadata as membersMeta } from "../src/app/(app)/settings/members/page";
import { APPEARANCE_HREF, SETTINGS_ROUTE } from "../src/app/(app)/settings/routes";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import { flattenLinks, type NavItem } from "../src/components/templates/nav-items";
import { LABELS } from "../src/generated/labels";
import { label } from "../src/modules/company-config";

vi.mock("server-only", () => ({}));

const ROOT = join(import.meta.dirname, "..");
const PREFS: ReadonlySet<string> = new Set(Object.values(LABELS).map((c) => c.pref));

const settingsOf = (nav: readonly NavItem[]) => nav.find((i) => i.href === SETTINGS_ROUTE)!;
const placesOf = (item: NavItem) => (item.sections ?? []).flatMap((s) => flattenLinks(s.items));

/** T-1: the names a person clicks on the rail and in the settings column. */
function checkNames(nav: readonly NavItem[]): void {
  const names = [...nav.map((i) => i.title), ...placesOf(settingsOf(nav)).map((l) => l.title)];
  for (const name of names) {
    if (!PREFS.has(name)) throw new Error(`T-1: not a concept of the label table: ${name}`);
    if ([...name].length > 17) throw new Error(`T-1: longer than 17 characters: ${name}`);
  }
}

/** T-2: the settings groups' heads. */
function checkHeads(nav: readonly NavItem[]): void {
  for (const section of settingsOf(nav).sections ?? []) {
    if (!section.title || !PREFS.has(section.title))
      throw new Error(
        `T-2: group head is not fixed words of the label table: ${section.title ?? "(none)"}`,
      );
  }
}

/** The register's route and title of every screen fragment. */
function register(): { id: string; route: string; title: string }[] {
  const dir = join(ROOT, "design/screens");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".yaml") && !f.startsWith("_"))
    .map((f) => {
      const text = readFileSync(join(dir, f), "utf8");
      const field = (k: string) => new RegExp(`^${k}: (.+)$`, "m").exec(text)?.[1]?.trim() ?? "";
      return { id: field("id"), route: field("route"), title: field("title") };
    });
}

/** T-3: a screen under the settings root names the entry in its head; the place follows «›». */
function checkHeadsOfPlaces(screens: ReturnType<typeof register>): void {
  for (const s of screens.filter((s) => s.route.startsWith(`${SETTINGS_ROUTE}/`))) {
    if (s.title !== "Settings")
      throw new Error(`T-3: ${s.id} heads with ${s.title}, not the settings entry`);
  }
}

describe("design/ia.md naming rules", () => {
  it("T-1: rail entries and settings places are label concepts of at most 17 characters", () => {
    checkNames(NAV);
  });

  it("T-1 · break: a hand-typed place is caught", () => {
    const broken = NAV.map((i) =>
      i.href === SETTINGS_ROUTE
        ? {
            ...i,
            sections: [{ title: label("Company"), items: [{ href: "/x", title: "Cài đặt sàn" }] }],
          }
        : i,
    );
    expect(() => checkNames(broken)).toThrow("T-1: not a concept of the label table: Cài đặt sàn");
  });

  it("T-2: the settings groups are «Cá nhân» then «Sàn», from the label table", () => {
    const nav = navFor();
    checkHeads(nav);
    expect((settingsOf(nav).sections ?? []).map((s) => s.title)).toEqual([
      label("PersonalSettings"),
      label("Company"),
    ]);
  });

  it("T-2 · break: a group headed by a person's name is caught", () => {
    const broken = NAV.map((i) =>
      i.href === SETTINGS_ROUTE
        ? { ...i, sections: [{ title: "[Tên] Quản trị MAU", items: placesOf(i) }] }
        : i,
    );
    expect(() => checkHeads(broken)).toThrow(
      "T-2: group head is not fixed words of the label table: [Tên] Quản trị MAU",
    );
  });

  it("T-3: every screen under /settings names the entry in its head", () => {
    const settings = register().filter((s) => s.route.startsWith(`${SETTINGS_ROUTE}/`));
    expect(settings.map((s) => s.id).sort()).toEqual([
      // Row 19a: the permission table and the admin log, two places of the company's group (planned until S3).
      "admin-log",
      "appearance",
      "company-layer",
      // Row ZL-1: the brokerage's Zalo connection, a place of the company's group (planned until its S3).
      "company-zalo",
      // Row 18a: the handover of a locked member's listings and contacts (planned until its S3 builds it).
      "handover",
      "members",
      "my-companies",
      "profile",
      "roles",
    ]);
    checkHeadsOfPlaces(register());
  });

  it("T-3 · break: a settings screen headed by its own name is caught", () => {
    const broken = register().map((s) => (s.id === "members" ? { ...s, title: "Member" } : s));
    expect(() => checkHeadsOfPlaces(broken)).toThrow(
      "T-3: members heads with Member, not the settings entry",
    );
  });

  it("T-3: the tab names the place open, as the second column does", async () => {
    const place = (href: string) => placesOf(settingsOf(NAV)).find((l) => l.href === href)!.title;
    expect(appearanceMeta.title).toBe(place(APPEARANCE_HREF));
    expect(membersMeta.title).toBe(place("/settings/members"));
    for (const [part, href] of [
      ["labels", "/settings/labels"],
      ["fields", "/settings/fields"],
      ["fee-schedule", "/settings/fee-schedule"],
    ] as const) {
      const meta = await layerMeta({ searchParams: Promise.resolve({ part }) });
      expect(meta.title, part).toBe(place(href));
    }
  });

  it("T-4: the place «Giao diện» and the row choosing the colour mode have different names", () => {
    const place = placesOf(settingsOf(NAV)).find((l) => l.href === APPEARANCE_HREF)!.title;
    expect(place).toBe(label("Appearance"));
    expect(FRAME_COPY.theme.row).toBe(label("ColorMode"));
    expect(FRAME_COPY.theme.row).not.toBe(place);
  });

  it("T-5: the settings entry has one name on the rail and in the account menu's shortcut", () => {
    expect(settingsOf(NAV).title).toBe(label("Settings"));
    const layout = readFileSync(join(ROOT, "src/app/(app)/layout.tsx"), "utf8");
    expect(layout).toContain('{ title: label("Settings"), href: PROFILE_HREF }');
  });
});
