// @vitest-environment jsdom
// Row IA-2 (ho-so-va-cac-san-cua-toi), E1 and E3: the person's group of the settings entry holds Profile, Appearance and
// My companies; My companies lists the person's companies and moves to another through the one switch door. The wanted
// answers are written by hand from the contract, never derived from the code they check.
//   person group order    — three places in order, no action, for every role (AC-1).
//   entry                 — each of the three addresses lights the settings entry for each of the four roles (AC-1).
//   companies list        — four cases written beforehand with a fake switch door (AC-4, AC-6, AC-7).
//   switch door           — useSwitchCompany answers false and does not reload when the server says no (AC-7).
//   label                 — «Hồ sơ của tôi», «Các sàn của tôi» come from the label table (AC-8).
// Each check has a break case that must fail with its pinned message.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const door = { switching: false, switchTo: vi.fn<(id: string) => Promise<SwitchOutcome>>() };
vi.mock("../src/app/(app)/company-switch", async (orig) => {
  const real = await orig<typeof import("../src/app/(app)/company-switch")>();
  return { ...real, useSwitchCompany: () => door, realUseSwitchCompany: real.useSwitchCompany };
});

import nextConfig from "../next.config";
import { NAV, settingsSections } from "../src/app/(app)/nav";
import * as switchModule from "../src/app/(app)/company-switch";
import type { SwitchOutcome } from "../src/app/(app)/company-switch";
import { MyCompaniesList } from "../src/app/(app)/settings/companies/my-companies-list";
import { SETTINGS_COPY } from "../src/app/(app)/settings/copy";
import {
  APPEARANCE_HREF,
  MY_COMPANIES_HREF,
  PROFILE_HREF,
  SETTINGS_ROUTE,
} from "../src/app/(app)/settings/routes";
import { currentEntry, flattenLinks } from "../src/components/templates/nav-items";
import type { Role } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { actionVisibility } from "../src/modules/identity";

const ROLES: Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];
const permittedFor = (roles: readonly Role[]) => (action: string, mine: boolean) =>
  actionVisibility(roles, action as never, mine) === "show";

/** Written by hand from AC-1. */
const PERSON_GROUP = [
  { href: "/settings/profile", title: "Hồ sơ của tôi" },
  { href: "/settings/appearance", title: "Giao diện" },
  { href: "/settings/companies", title: "Các sàn của tôi" },
];

function personGroup(sections = settingsSections()) {
  const g = sections.find((s) => s.title === label("PersonalSettings"));
  if (!g) throw new Error("person group missing");
  return flattenLinks(g.items).map((l) => ({ href: l.href, title: l.title, action: l.action }));
}

function checkOrder(group: { href: string; title: string; action?: string }[]) {
  const got = group.map(({ href, title }) => ({ href, title }));
  if (JSON.stringify(got) !== JSON.stringify(PERSON_GROUP)) throw new Error("person group order");
  if (group.some((l) => l.action)) throw new Error("person group gated by an action");
}

describe("person group order (AC-1)", () => {
  it("holds Profile, Appearance, My companies in order, none behind an action", () => {
    checkOrder(personGroup());
    expect([PROFILE_HREF, APPEARANCE_HREF, MY_COMPANIES_HREF]).toEqual(
      PERSON_GROUP.map((l) => l.href),
    );
  });
  it("chiều đỏ: two places swapped", () => {
    const swapped = personGroup();
    [swapped[0], swapped[1]] = [swapped[1]!, swapped[0]!];
    expect(() => checkOrder(swapped)).toThrow("person group order");
  });
});

describe("entry (AC-1)", () => {
  for (const role of ROLES)
    for (const href of PERSON_GROUP.map((l) => l.href))
      it(`${href} lights the settings entry for ${role}`, () => {
        const entry = currentEntry(NAV, [role], href, permittedFor([role]));
        expect(entry?.href).toBe(SETTINGS_ROUTE);
      });
});

describe("the entry opens Profile (AC-2, Hỏi-1 lối A)", () => {
  it("the root /settings leads to Profile before any page streams", async () => {
    const redirects = await nextConfig.redirects!();
    const root = redirects.find((r) => r.source === SETTINGS_ROUTE);
    if (root?.destination !== PROFILE_HREF)
      throw new Error(`the entry opens ${root?.destination}, not Profile`);
    expect(root).toEqual({ source: SETTINGS_ROUTE, destination: PROFILE_HREF, permanent: false });
  });

  it("the account menu's «Cài đặt» shortcut opens Profile", () => {
    const layout = readFileSync(join(__dirname, "..", "src/app/(app)/layout.tsx"), "utf8");
    expect(layout).toContain('{ title: label("Settings"), href: PROFILE_HREF }');
  });
});

const A = { id: "a", name: "[Sàn A]" };
const B = { id: "b", name: "[Sàn B]" };

function rows() {
  return [...document.querySelectorAll('[data-slot="settings-row"]')].map((r) => ({
    name: r.querySelector('[data-slot="company-row-name"]')?.textContent,
    current: !!r.querySelector('[data-slot="company-current"]'),
    button: r.querySelector('[data-slot="company-switch-to"]')?.getAttribute("aria-label") ?? null,
  }));
}

describe("companies list (AC-4, AC-6, AC-7)", () => {
  beforeEach(() => {
    door.switching = false;
    door.switchTo.mockReset();
  });
  afterEach(cleanup);

  it("two companies, working in A: A «Đang làm» with no button, B «Đổi sang [Sàn B]»", () => {
    render(<MyCompaniesList companies={[A, B]} currentId="a" title="Các sàn của tôi" />);
    expect(rows()).toEqual([
      { name: "[Sàn A]", current: true, button: null },
      { name: "[Sàn B]", current: false, button: "Đổi sang [Sàn B]" },
    ]);
    expect(screen.getByText("Đang làm")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Đổi sang [Sàn B]" }).textContent).toBe("Đổi sang");
  });

  it("one company: one row «Đang làm», no button", () => {
    render(<MyCompaniesList companies={[A]} currentId="a" title="Các sàn của tôi" />);
    expect(rows()).toEqual([{ name: "[Sàn A]", current: true, button: null }]);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("no company chosen: every row has a button, none «Đang làm»", () => {
    render(<MyCompaniesList companies={[A, B]} currentId={null} title="Các sàn của tôi" />);
    expect(rows().map((r) => [r.current, r.button])).toEqual([
      [false, "Đổi sang [Sàn A]"],
      [false, "Đổi sang [Sàn B]"],
    ]);
  });

  it("no company: the sentence, no row", () => {
    render(<MyCompaniesList companies={[]} currentId={null} title="Các sàn của tôi" />);
    expect(screen.getByText("Bạn chưa thuộc sàn nào. Nhờ quản trị sàn mời bạn.")).toBeTruthy();
    expect(rows()).toHaveLength(0);
  });

  it("a press calls the door once with the company's id; a refused move says so and keeps the rows", async () => {
    let answer!: (outcome: SwitchOutcome) => void;
    door.switchTo.mockImplementation(() => new Promise((r) => (answer = r)));
    render(<MyCompaniesList companies={[A, B]} currentId="a" title="Các sàn của tôi" />);
    fireEvent.click(screen.getByRole("button", { name: "Đổi sang [Sàn B]" }));
    expect(door.switchTo).toHaveBeenCalledTimes(1);
    expect(door.switchTo).toHaveBeenCalledWith("b");
    await act(async () => answer("server"));
    expect(screen.getByRole("alert").textContent).toBe(
      "Chưa đổi được sàn — máy chủ báo lỗi. Bạn thử lại sau ít phút.",
    );
    expect(rows()[0]).toEqual({ name: "[Sàn A]", current: true, button: null });
  });

  it.each([
    [
      "not-member",
      "Chưa đổi được sàn — bạn không còn thuộc [Sàn B]. Tải lại trang để thấy danh sách mới.",
    ],
    ["signed-out", "Chưa đổi được sàn — phiên đăng nhập đã hết. Bạn đăng nhập lại rồi đổi lại."],
    ["offline", "Chưa đổi được sàn — mất kết nối mạng. Có mạng lại thì bấm «Đổi sang» lần nữa."],
  ] as const)("a move refused as %s says why and what to do next", async (why, sentence) => {
    door.switchTo.mockResolvedValue(why);
    render(<MyCompaniesList companies={[A, B]} currentId="a" title="Các sàn của tôi" />);
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "Đổi sang [Sàn B]" })),
    );
    expect(screen.getByRole("alert").textContent).toBe(sentence);
  });

  it("every button is off while the door is moving", () => {
    door.switching = true;
    render(
      <MyCompaniesList companies={[A, B, { id: "c", name: "[Sàn C]" }]} currentId="a" title="x" />,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    if (buttons.some((b) => !(b as HTMLButtonElement).disabled))
      throw new Error("buttons stay live while switching");
  });
});

describe("switch door (AC-7)", () => {
  const real = (
    switchModule as unknown as { realUseSwitchCompany: typeof switchModule.useSwitchCompany }
  ).realUseSwitchCompany;
  afterEach(() => {
    vi.unstubAllGlobals();
    refresh.mockReset();
  });

  it.each([
    [500, "server"],
    [403, "not-member"],
    [401, "signed-out"],
  ] as const)("answers why and does not reload when the server says %i", async (status, why) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status })),
    );
    const { result } = renderHook(() => real("a"));
    let outcome: SwitchOutcome = "done";
    await act(async () => {
      outcome = await result.current.switchTo("b");
    });
    if (outcome === "done") throw new Error("switch failure is silent");
    expect(outcome).toBe(why);
    expect(refresh).not.toHaveBeenCalled();
    expect(result.current.switching).toBe(false);
  });

  it("answers done and reloads when the session moved", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 200 })),
    );
    const { result } = renderHook(() => real("a"));
    let outcome: SwitchOutcome = "server";
    await act(async () => {
      outcome = await result.current.switchTo("b");
    });
    expect(outcome).toBe("done");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("answers offline when the network fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("offline"))),
    );
    const { result } = renderHook(() => real("a"));
    let outcome: SwitchOutcome = "done";
    await act(async () => {
      outcome = await result.current.switchTo("b");
    });
    expect(outcome).toBe("offline");
  });
});

describe("label (AC-8)", () => {
  it("label('Profile') = «Hồ sơ của tôi», label('MyCompanies') = «Các sàn của tôi», and they title the two places", () => {
    expect(label("Profile")).toBe("Hồ sơ của tôi");
    expect(label("MyCompanies")).toBe("Các sàn của tôi");
    const titles = personGroup().map((l) => l.title);
    expect(titles).toContain(label("Profile"));
    expect(titles).toContain(label("MyCompanies"));
    expect(SETTINGS_COPY.switchToNamed("[Sàn B]")).toBe("Đổi sang [Sàn B]");
  });
});
