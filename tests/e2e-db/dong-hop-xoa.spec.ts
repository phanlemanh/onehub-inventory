// decision:wcag-aa
// decision:no-sideways-scroll
// decision:theme-modes
// Row 18f (dong-hop-xoa-ca-lop, _acceptance/dong-hop-xoa-ca-lop/evals.yaml E6, E10, E11, E12, E14, E15, E17, E18), signed
// in, on the lane's Postgres: the erase dialog of the Contacts screen closed in every way the server can leave it. The
// erase reaches the real server and its answer is cut on the way back (ô gốc, còn người đến hạn), never reaches it
// (không tới máy chủ), the question «erased?» that follows is cut too (chưa rõ) or held while the box closes (đóng lúc
// đang hỏi), the erase itself is held while the box closes (đóng lúc còn treo), the question over HTTP (hỏi đã xoá chưa),
// and the states at 360 and 1440, light and dark, with axe and the gate frames (ảnh cổng · hai khổ · axe). Test data
// only: «[Tên]» and 0900 000 0xx.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type Route, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL, OUTBOX } from "../../playwright.db.config";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { CONTACTS_COPY } from "../../src/modules/contacts/ui/contacts-copy";
import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { seedSampleInventory } from "../db/can-mau";
import { shellReady } from "./dang-nhap-vai";

/** A sonner toast stands in its last state: mounted, and faded in to full opacity. */
async function toastSettled(toast: Locator): Promise<void> {
  await expect(toast).toHaveAttribute("data-mounted", "true");
  await expect(toast).toHaveCSS("opacity", "1");
}

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const W = { erase: label("EraseContactPersonalData"), fullName: label("ContactFullName") };

/** The sentences of the design (D3) and the owner's words (Hỏi-2, Hỏi-3), written here, not read from copy files. */
const SAID = {
  done: "Đã xoá tên và số theo yêu cầu.",
  thisOne: "Đã xoá liên hệ này.",
  notErased: "Chưa xoá tên và số của liên hệ này.",
  unknown:
    "Chưa rõ đã xoá chưa vì máy chủ không trả lời. Tải lại trang: dòng còn trên danh sách là chưa xoá.",
  cancel: "Thôi",
};

type Who = "T" | "P";
const PEOPLE: Record<Who, { role: string; name: string }> = {
  T: { role: "TeamLead", name: "[Tên] Trưởng nhóm" },
  P: { role: "ListAgent", name: "[Tên] Đầu chủ P" },
};

/** L in use with two numbers; L2 in use (the control of the question); R1, R2 removed, keeping L's numbers when asked. */
const L = { name: "[Tên] Chủ 31", phones: ["0900000031", "0900000032"] };
const L2 = { name: "[Tên] Chủ 33", phones: ["0900000033"] };
const R = [
  { name: "[Tên] Chủ 34", phones: ["0900000031"] },
  { name: "[Tên] Chủ 35", phones: ["0900000032"] },
];

interface World {
  company: string;
  people: Record<Who, { id: string; email: string }>;
  l: string;
  l2: string;
  r: string[];
}

/** A company of its own with T, P, L, L2 and, when `due`, R1 and R2 removed yesterday keeping L's numbers. */
async function world(info: TestInfo, tag: string, due = false): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[MAU đóng hộp xoá ${stamp}]`,
    ])
  ).rows[0]!.id;
  const people = {} as World["people"];
  for (const who of Object.keys(PEOPLE) as Who[]) {
    const email = `dhx-${who.toLowerCase()}-${stamp}@example.test`;
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, PEOPLE[who].name],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, PEOPLE[who].name, [PEOPLE[who].role]],
    );
    people[who] = { id, email };
  }
  const contact = async (c: { name: string; phones: readonly string[] }, removed: boolean) => {
    const id = crypto.randomUUID();
    await owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
         removed_at, removed_by)
       values ($1, $2, $3, '{Seller}', $4, $5, $6, $6,
         case when $7 then now() - interval '1 day' end, case when $7 then $6::uuid end)`,
      [id, company, c.name, c.phones.join(", "), c.phones[0], people.P.id, removed],
    );
    return id;
  };
  const l = await contact(L, false);
  const l2 = await contact(L2, false);
  const r = due ? [await contact(R[0]!, true), await contact(R[1]!, true)] : [];
  return { company, people, l, l2, r };
}

function codes(email: string): string[] {
  if (!existsSync(OUTBOX)) return [];
  return readFileSync(OUTBOX, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { email: string; text: string; kind?: string })
    .filter((m) => m.email === email && m.kind !== "invite")
    .map((m) => (m.text.match(/\b\d{6}\b/g) ?? [])[0] ?? "");
}

async function signIn(page: Page, w: World, who: Who): Promise<void> {
  const email = w.people[who].email;
  await page.context().clearCookies();
  const before = codes(email).length;
  await page.goto("/login");
  await expect(page.locator('[data-state="email"][data-ready]')).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Email").press("Enter");
  await expect(page.locator('[data-state="code"]')).toBeVisible();
  await expect.poll(() => codes(email).length, { timeout: 20_000 }).toBe(before + 1);
  const code = page.getByLabel("Mã đăng nhập");
  await code.fill(codes(email).at(-1)!);
  await code.press("Enter");
  await shellReady(page, { timeout: 60_000 });
}

async function contactsReady(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}
async function openContacts(page: Page): Promise<void> {
  await page.goto("/contacts");
  await contactsReady(page);
}

const row = (page: Page, id: string) => page.locator(`tbody tr[data-row-id="${id}"]`);
const dimRows = (page: Page) => page.locator("tbody tr[data-row-id]:has([data-row-muted])");
const eraseBox = (page: Page) => page.locator('[data-slot="contact-erase"]');

/** Every notice said from now on, in order, kept in the page: what is said stays said, even after it fades. */
async function recordNotices(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const said: string[] = [];
    const seen = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll("[data-sonner-toast]")) {
        const text = el.textContent?.trim() ?? "";
        if (seen.has(el) || text === "") continue;
        seen.add(el);
        said.push(text);
      }
    };
    scan();
    new MutationObserver(scan).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    (window as unknown as { __dhxSaid: string[] }).__dhxSaid = said;
  });
  return () => page.evaluate(() => [...(window as unknown as { __dhxSaid: string[] }).__dhxSaid]);
}

/** What the server holds for L: its name, and whether it is erased. */
async function lOnServer(w: World): Promise<{ full_name: string | null; erased: boolean }> {
  return (
    await owner.query<{ full_name: string | null; erased: boolean }>(
      "select full_name, erased_at is not null as erased from contacts where id = $1",
      [w.l],
    )
  ).rows[0]!;
}

/** A colleague's save of L while the erase is held: the version grows by one (as the table owner, past the guards). */
async function savedMeanwhile(w: World): Promise<void> {
  await owner.query("begin");
  try {
    await owner.query("set local session_replication_role = replica");
    await owner.query("update contacts set version = version + 1, notes = 'đổi' where id = $1", [
      w.l,
    ]);
    await owner.query("commit");
  } catch (err) {
    await owner.query("rollback");
    throw err;
  }
}

const eraseOf = (id: string) => (u: URL) => u.pathname === `/api/v1/contacts/${id}/erase`;
const method = (route: Route) => route.request().method();

/** A gate a request waits at until it is opened. */
function gate() {
  let open = () => {};
  const shut = new Promise<void>((r) => (open = r));
  return { shut, open };
}

/** How the page meets the erase of L: the POST and the GET …/erase. */
interface Cut {
  /** The POST: reaches the server, answer cut (`cut`); cut before the server (`lost`); held, then sent (`held`). */
  post?: "cut" | "lost" | "held";
  /** The GET …/erase: cut (`lost`) or held until opened (`held`). */
  ask?: "lost" | "held";
}

/** Routes the erase of L as `cut` says; answers the gates of the held requests and a seen flag for each. */
async function routeErase(page: Page, w: World, cut: Cut) {
  const post = gate();
  const ask = gate();
  const seen = { post: false, ask: false };
  // One matcher for route and unroute: Playwright unroutes a function matcher by identity, not by what it matches.
  const matches = eraseOf(w.l);
  await page.route(matches, async (route) => {
    if (method(route) === "POST") {
      seen.post = true;
      if (cut.post === "lost") return route.abort("connectionrefused");
      if (cut.post === "held") {
        await post.shut;
        return route.fallback();
      }
      if (cut.post === "cut") {
        const res = await route.fetch();
        await res.body();
        return route.abort("connectionclosed");
      }
      return route.fallback();
    }
    seen.ask = true;
    if (cut.ask === "lost") return route.abort("connectionclosed");
    if (cut.ask === "held") await ask.shut;
    return route.fallback();
  });
  return { post, ask, seen, clear: () => page.unroute(matches) };
}

/** Opens L's erase box from its «…» and presses «Xoá tên và số» (the day stays today). */
async function pressErase(page: Page): Promise<void> {
  await page.getByLabel(`Lọc cột ${W.fullName}`).fill(L.name);
  await page
    .locator("tbody tr")
    .filter({ hasText: L.name })
    .getByRole("button", { name: `Việc với ${L.name}` })
    .click();
  await page.getByRole("menuitem", { name: W.erase }).click();
  await expect(eraseBox(page)).toContainText(L.name);
  await pressAnswer(eraseBox(page).getByRole("button", { name: W.erase }));
}

async function cancel(page: Page): Promise<void> {
  await eraseBox(page).getByRole("button", { name: SAID.cancel }).click();
  await expect(eraseBox(page)).toHaveCount(0);
}

/** No line on the page or in what was said that starts «Chưa xoá» (never said when the server erased). */
async function neverNotErased(page: Page, said: () => Promise<string[]>): Promise<void> {
  expect((await said()).filter((t) => t.startsWith("Chưa xoá"))).toEqual([]);
  expect(await page.locator("body").innerText()).not.toContain("Chưa xoá");
}

const ONE_WIDTH = "1440";
const TWO_WIDTHS = ["360", "1440"];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const WIDE = { width: 1440, height: 900 };

test.describe("dong-hop-xoa (Postgres của dãy)", () => {
  test("ô gốc · đóng lúc đang hỏi: the answer is cut, «Thôi» while the box asks the server — one «Đã xoá…», L empty and gone", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "goc");
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    const r = await routeErase(page, w, { post: "cut", ask: "held" });
    await pressErase(page);
    await expect.poll(() => r.seen.ask, { message: "the box asked the server" }).toBe(true);
    await cancel(page);
    expect(await said(), "nothing said before the question settles").toEqual([]);
    r.ask.open();
    await expect.poll(said, { message: "expected notice Đã xoá" }).toEqual([SAID.done]);
    await neverNotErased(page, said);
    expect(await lOnServer(w)).toEqual({ full_name: null, erased: true });
    await expect(row(page, w.l), "L left the grid").toHaveCount(0);
    await r.clear();
    await page.reload();
    await contactsReady(page);
    await expect(row(page, w.l2), "đối chứng: the grid drew its list").toHaveCount(1);
    await expect(row(page, w.l)).toHaveCount(0);
  });

  test("ô gốc · để hộp mở: the answer is cut, the box asks and closes by itself — one «Đã xoá…»", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "mo");
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    await routeErase(page, w, { post: "cut" });
    await pressErase(page);
    await expect(eraseBox(page)).toHaveCount(0);
    await expect.poll(said, { message: "expected notice Đã xoá" }).toEqual([SAID.done]);
    await neverNotErased(page, said);
    expect(await lOnServer(w)).toEqual({ full_name: null, erased: true });
    await expect(row(page, w.l)).toHaveCount(0);
  });

  test("còn người đến hạn: the answer is cut and R1, R2 keep L's numbers — «Đã xoá liên hệ này.» names 2, R1 and R2 dim at the top", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "con", true);
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    await routeErase(page, w, { post: "cut" });
    await pressErase(page);
    await expect.poll(async () => (await said()).length).toBe(1);
    const [line] = await said();
    expect(line!.startsWith(SAID.thisOne), "notice lacks Đã xoá liên hệ này").toBe(true);
    expect(line).toContain("Còn 2 ");
    await neverNotErased(page, said);
    const marked = await owner.query<{ id: string }>(
      "select id from contacts where company_id = $1 and erase_due_on is not null",
      [w.company],
    );
    expect(marked.rows.map((x) => x.id).sort()).toEqual([...w.r].sort());
    await expect(dimRows(page)).toHaveCount(2);
    const top = await page
      .locator("tbody tr[data-row-id]")
      .evaluateAll((trs) => trs.slice(0, 2).map((tr) => tr.getAttribute("data-row-id")));
    expect(top.sort(), "R1, R2 at the top").toEqual([...w.r].sort());
  });

  test("không tới máy chủ · Thôi: the erase never reaches the server — «Chưa gửi được…», L stays", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "khong-toi");
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    await routeErase(page, w, { post: "lost" });
    await pressErase(page);
    await expect(eraseBox(page)).toContainText(CONTACTS_COPY.erase.failed);
    await cancel(page);
    await expect(row(page, w.l), "expected L on the grid, notice Đã xoá").toHaveCount(1);
    expect((await said()).filter((t) => t.startsWith("Đã xoá"))).toEqual([]);
    expect((await lOnServer(w)).full_name).toBe(L.name);
  });

  test("không tới máy chủ · Thử lại: the erase never reaches the server, then «Thử lại» erases L", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "thu-lai");
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    const r = await routeErase(page, w, { post: "lost" });
    await pressErase(page);
    await expect(eraseBox(page)).toContainText(CONTACTS_COPY.erase.failed);
    await r.clear();
    // The server only said that nothing was erased: same person, same version, so «Thử lại» takes a press at once (row NQ-B).
    await eraseBox(page).getByRole("button", { name: FRAME_COPY.retry }).click();
    await expect(eraseBox(page)).toHaveCount(0);
    await expect.poll(said).toEqual([SAID.done]);
    expect(await lOnServer(w)).toEqual({ full_name: null, erased: true });
  });

  test("chưa rõ: the answer and the question are both cut — «Chưa rõ…» in the box and after «Thôi», a reload shows the truth", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "chua-ro");
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    const r = await routeErase(page, w, { post: "cut", ask: "lost" });
    await pressErase(page);
    await expect(eraseBox(page)).toContainText(SAID.unknown);
    await cancel(page);
    await expect.poll(said, { message: "expected Chưa rõ, got Đã xoá" }).toEqual([SAID.unknown]);
    expect(await page.locator("body").innerText()).not.toMatch(/Đã xoá|Chưa xoá/);
    await r.clear();
    await page.reload();
    await contactsReady(page);
    await expect(row(page, w.l2)).toHaveCount(1);
    await expect(row(page, w.l), "erased on the server: L is gone after a reload").toHaveCount(0);
  });

  for (const [what, edit, line] of [
    ["bản mới", true, SAID.notErased],
    ["xoá xong", false, SAID.done],
  ] as const)
    test(`đóng lúc còn treo · ${what}: «Thôi» while the erase is held, then it reaches the server — one notice`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== ONE_WIDTH, "1440");
      test.setTimeout(240_000);
      const w = await world(info, edit ? "treo-moi" : "treo-xong");
      await signIn(page, w, "T");
      await openContacts(page);
      const said = await recordNotices(page);
      const r = await routeErase(page, w, { post: "held" });
      await pressErase(page);
      await expect.poll(() => r.seen.post).toBe(true);
      await cancel(page);
      if (edit) await savedMeanwhile(w);
      const answered = page.waitForResponse(
        (res) => eraseOf(w.l)(new URL(res.url())) && res.request().method() === "POST",
      );
      r.post.open();
      expect((await answered).status()).toBe(edit ? 409 : 200);
      await expect.poll(said, { message: "no notice after the send settled" }).toEqual([line]);
      expect((await lOnServer(w)).full_name).toBe(edit ? L.name : null);
    });

  test("hỏi đã xoá chưa: GET …/erase answers {erased} only, for the team lead; a list agent is refused as by the erase", async ({
    browser,
    page,
  }, info) => {
    test.skip(info.project.name !== ONE_WIDTH, "1440");
    test.setTimeout(240_000);
    const w = await world(info, "hoi");
    await signIn(page, w, "T");
    const version = (
      await owner.query<{ version: number }>("select version from contacts where id = $1", [w.l])
    ).rows[0]!.version;
    expect(
      (
        await page.request.post(`/api/v1/contacts/${w.l}/erase`, {
          data: { version, requestedOn: new Date().toISOString().slice(0, 10) },
        })
      ).status(),
    ).toBe(200);
    for (const [id, erased] of [
      [w.l, true],
      [w.l2, false],
    ] as const) {
      const res = await page.request.get(`/api/v1/contacts/${id}/erase`);
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ erased });
    }
    const context = await browser.newContext({ baseURL: info.project.use.baseURL! });
    const agent = await context.newPage();
    try {
      await signIn(agent, w, "P");
      expect((await agent.request.get(`/api/v1/contacts/${w.l2}/erase`)).status()).toBe(403);
    } finally {
      await context.close();
    }
  });

  /** The states of the gate frames: how the erase of L is cut, and how the box is left. */
  const STATES = [
    { state: "hop-chua-ro", cut: { post: "cut", ask: "lost" }, close: false, due: false },
    { state: "dong-chua-ro", cut: { post: "cut", ask: "lost" }, close: true, due: false },
    { state: "dong-da-xoa", cut: { post: "cut" }, close: false, due: false },
    { state: "dong-con-nguoi", cut: { post: "cut" }, close: false, due: true },
    { state: "dong-chua-xoa", cut: { post: "held" }, close: true, due: false },
  ] as const;

  test("ảnh cổng · hai khổ · axe: each state at the project's width, light and dark — axe clean, the lines fit, a frame each", async ({
    page,
  }, info) => {
    test.skip(!TWO_WIDTHS.includes(info.project.name), "360 and 1440");
    test.setTimeout(600_000);
    const dir = process.env["SHOTS_DIR"] ?? info.outputPath("anh-cong");
    mkdirSync(dir, { recursive: true });
    const width = info.project.name;
    for (const s of STATES) {
      const w = await world(info, `anh-${s.state}`, s.due);
      // The erase is pressed through the grid at 1440, where a row's «…» is in reach; the frames at the project's width.
      await page.setViewportSize(WIDE);
      await page.emulateMedia({ colorScheme: "light" });
      await signIn(page, w, "T");
      await openContacts(page);
      const r = await routeErase(page, w, s.cut);
      await pressErase(page);
      if (s.state === "dong-chua-xoa") {
        await expect.poll(() => r.seen.post).toBe(true);
        await cancel(page);
        await savedMeanwhile(w);
        r.post.open();
      } else if (s.close) {
        await expect(eraseBox(page)).toContainText(SAID.unknown);
        await cancel(page);
      }
      if (s.state === "hop-chua-ro") await expect(eraseBox(page)).toContainText(SAID.unknown);
      else await expect(page.locator("[data-sonner-toast]").first()).toBeVisible();
      await page.setViewportSize(info.project.use.viewport!);
      for (const scheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        const toast = page.locator("[data-sonner-toast]").first();
        if (s.state !== "hop-chua-ro") await toast.hover();
        // The toast mounts faded and fades in: read it only once it stands in its last state, or axe sees faint words.
        if (s.state !== "hop-chua-ro") await toastSettled(toast);
        await dungYen(page);
        const spill = await page.evaluate(() => {
          const frame = document.documentElement.clientWidth;
          const out: string[] = [];
          if (document.documentElement.scrollWidth > frame + 1) out.push("trang cuộn ngang");
          const box = document.querySelector<HTMLElement>('[data-slot="contact-erase"]');
          if (box && box.scrollWidth > box.clientWidth + 1) out.push("lời trong hộp rộng hơn hộp");
          for (const el of document.querySelectorAll<HTMLElement>(
            "[data-sonner-toast], [data-sonner-toast] *",
          )) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && (r.right > frame + 1 || r.left < -1))
              out.push(`lời báo ra ngoài khung: ${(el.textContent ?? "").slice(0, 30)}`);
          }
          return out;
        });
        expect(spill, `${s.state} ${scheme}`).toEqual([]);
        const axe = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .include(
            s.state === "hop-chua-ro" ? '[data-slot="contact-erase"]' : "[data-sonner-toaster]",
          )
          .exclude("nextjs-portal")
          .analyze();
        expect(
          axe.violations
            .filter((v) => v.impact === "serious" || v.impact === "critical")
            .map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join(" | ")}`),
          `${s.state} ${scheme}`,
        ).toEqual([]);
        await dungYen(page);
        await chupAnh(page, {
          path: join(dir, `E11-${s.state}-${width}-${scheme === "light" ? "sang" : "toi"}.png`),
        });
      }
      await r.clear();
      await page.context().clearCookies();
    }
  });

  // The screen proof's «Ảnh cạnh màn mẫu» (_acceptance/dong-hop-xoa-ca-lop/chung-minh-man.md): Contacts after the box
  // was closed on an answer and a question both lost — the «Chưa rõ…» notice over the grid — beside Bảng hàng (the
  // family's model screen), at each of the four widths, light, the same company on both sides (the sample inventory),
  // as the team lead. Behind DHX_ANH=1: it writes into the record's evidence folder.
  test("anh-canh-man-mau: Contacts with the «Chưa rõ…» notice beside Bảng hàng at the project's width, light", async ({
    page,
  }, info) => {
    test.skip(process.env["DHX_ANH"] !== "1", "DHX_ANH=1");
    test.setTimeout(300_000);
    const dir = join(process.cwd(), "_acceptance", "dong-hop-xoa-ca-lop", "evidence");
    mkdirSync(dir, { recursive: true });
    const w = await world(info, "canh");
    await seedSampleInventory(owner, w.company, { id: w.people.T.id, name: PEOPLE.T.name });
    const viewport = info.project.use.viewport!;
    await page.emulateMedia({ colorScheme: "light" });
    // The erase is pressed through the grid at 1440, where a row's «…» is in reach; the pictures at the project's width.
    await page.setViewportSize(WIDE);
    await signIn(page, w, "T");
    await openContacts(page);
    const said = await recordNotices(page);
    const r = await routeErase(page, w, { post: "cut", ask: "lost" });
    await pressErase(page);
    await expect(eraseBox(page)).toContainText(SAID.unknown);
    await cancel(page);
    await expect.poll(said).toEqual([SAID.unknown]);
    await r.clear();
    await page.setViewportSize(viewport);
    await page.locator("[data-sonner-toast]").first().hover();
    await dungYen(page);
    const shots = [join(dir, `contacts-${viewport.width}.png`)];
    await chupAnh(page, { path: shots[0]! });
    await page.mouse.move(0, 0);
    await page.goto("/inventory");
    await page.waitForLoadState("networkidle");
    await regionReady(page);
    await pageReady(page);
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    await dungYen(page);
    shots.push(join(dir, `inventory-${viewport.width}.png`));
    await chupAnh(page, { path: shots[1]! });
    for (const file of shots) {
      expect(existsSync(file), file).toBe(true);
      // A PNG's width is the big-endian number at bytes 16–19 (its IHDR chunk).
      expect(readFileSync(file).readUInt32BE(16), `${file}: as wide as the project`).toBe(
        viewport.width,
      );
    }
  });
});
