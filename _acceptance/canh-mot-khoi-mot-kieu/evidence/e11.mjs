import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const BASE = "http://127.0.0.1:3470";
const DIR = new URL(".", import.meta.url).pathname;
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const net = [], log = [];
const ok = (name, v, extra = "") => log.push(`${v ? "PASS" : "FAIL"} ${name} ${extra}`);
const browser = await chromium.launch();
async function ctx(tag, opts) {
  const c = await browser.newContext(opts);
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.on("console", (m) => m.type() === "error" && net.push(`${tag} console-error ${m.text().slice(0, 300)}`));
  p.on("pageerror", (e) => net.push(`${tag} pageerror ${e.message}`));
  p.on("request", (r) => ["fetch", "xhr"].includes(r.resourceType()) && net.push(`${tag} ${r.resourceType()} ${r.method()} ${r.url()}`));
  p.on("response", (r) => (["fetch", "xhr", "document"].includes(r.request().resourceType()) || r.status() >= 400) && net.push(`${tag} status ${r.status()} ${r.request().resourceType()} ${r.url()}`));
  p.on("requestfailed", (r) => net.push(`${tag} failed ${r.resourceType()} ${r.url()} ${r.failure()?.errorText}`));
  return p;
}
async function open(p, role) {
  await p.goto(`${BASE}/inventory?role=${role}`);
  await p.locator("[data-record-open]").first().waitFor();
  await p.waitForLoadState("networkidle");
  await p.waitForTimeout(1500);
  await p.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
}
const panel = (p) => p.locator('[data-slot="record-panel"]');
async function checkQuestion(p, tag) {
  const q = p.getByRole("alertdialog");
  await q.first().waitFor({ timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(700);
  const n = await p.locator('[role="alertdialog"]').filter({ visible: true }).count();
  ok(`${tag} exactly one alertdialog`, n === 1, `count=${n}`);
  if (!n) return;
  const m = await q.first().evaluate((el) => {
    const within = (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
    const clipped = [...el.querySelectorAll("*")].filter((e) => e.textContent.trim() && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && getComputedStyle(e).overflow !== "visible" && e.clientWidth > 1).map((e) => e.tagName + ":" + e.textContent.slice(0, 30));
    const buttons = [...el.querySelectorAll("button")].map((b) => { const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { t: b.textContent.trim(), top: b === h || b.contains(h), within: within(b), clip: b.scrollWidth > b.clientWidth + 1 }; });
    return { text: el.innerText, within: within(el), clipped, buttons };
  });
  ok(`${tag} title «Bỏ thay đổi?»`, m.text.includes("Bỏ thay đổi?"), JSON.stringify(m.text));
  for (const t of ["Bỏ thay đổi", "Ở lại"]) {
    const b = m.buttons.find((b) => b.t === t);
    ok(`${tag} button «${t}» on top, in viewport, not clipped`, !!b && b.top && b.within && !b.clip, JSON.stringify(b));
  }
  ok(`${tag} dialog in viewport, no clipped text`, m.within && m.clipped.length === 0, JSON.stringify(m.clipped));
}
async function step(name, fn) {
  try { await fn(); } catch (e) { ok(`${name} ran`, false, e.message.slice(0, 700)); }
}
// Step 1
await step("step1", async () => {
  const p = await ctx("s1", { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true, colorScheme: "light", locale: "vi-VN" });
  await open(p, "ListAgent");
  await p.locator(`[data-record-open="${KEPT}"]`).filter({ visible: true }).first().tap();
  await panel(p).waitFor();
  await p.locator('[data-slot="quick-edit-price-tap"]').tap();
  const input = p.locator('[data-slot="quick-edit-price-input"]');
  await input.waitFor();
  await p.waitForTimeout(800);
  const was = await input.inputValue();
  await input.fill("4650000000");
  const now = await input.inputValue();
  ok("s1 price changed", was !== now, `${was} -> ${now}`);
  await p.touchscreen.tap(180, 40);
  await checkQuestion(p, "s1");
  await p.screenshot({ path: DIR + "E11-step1.png" });
});
// Step 2
await step("step2", async () => {
  const p = await ctx("s2", { viewport: { width: 1440, height: 900 }, colorScheme: "light", locale: "vi-VN" });
  await open(p, "ListAgent");
  await p.locator(`[data-record-open="${KEPT}"]`).filter({ visible: true }).first().click();
  await panel(p).waitFor();
  const owner = p.locator('[data-slot="record-owner"]');
  await owner.getByRole("button", { name: /Ghi chủ nhà/ }).first().click();
  await p.waitForTimeout(800);
  const name = owner.getByRole("textbox", { name: /Tên/ }).first();
  await name.click();
  await name.pressSequentially("[Tên]");
  ok("s2 name typed", (await name.inputValue()) === "[Tên]", await name.inputValue());
  await p.waitForTimeout(600);
  await p.locator('[data-slot="record-panel-close"]').filter({ visible: true }).first().click();
  await checkQuestion(p, "s2");
  await p.screenshot({ path: DIR + "E11-step2.png" });
  await p.getByRole("button", { name: "Ở lại", exact: true }).click();
  await p.waitForTimeout(1200);
  const q = await p.locator('[role="alertdialog"]').filter({ visible: true }).count();
  ok("s2 after Ở lại: no dialog", q === 0, `count=${q}`);
  ok("s2 after Ở lại: record open", await panel(p).isVisible(), await panel(p).getAttribute("data-record-id"));
  const v = await name.inputValue();
  ok("s2 after Ở lại: name still «[Tên]»", v === "[Tên]", v);
  await p.screenshot({ path: DIR + "E11-step3.png" });
});
// Step 3
await step("step3", async () => {
  const p = await ctx("s3", { viewport: { width: 1440, height: 900 }, colorScheme: "dark", locale: "vi-VN" });
  await open(p, "BuyerAgent");
  ok("s3 dark theme", await p.evaluate(() => document.documentElement.classList.contains("dark")));
  await p.locator("tbody tr[data-row-id] [data-record-open]").first().click();
  await panel(p).waitFor();
  await p.waitForTimeout(800);
  await p.locator('[data-slot="record-pin"]').filter({ visible: true }).first().click();
  await p.waitForTimeout(800);
  await p.locator('[data-slot="record-panel-close"]').filter({ visible: true }).first().click();
  await p.waitForTimeout(800);
  ok("s3 record closed", (await panel(p).filter({ visible: true }).count()) === 0);
  const boxes = p.getByRole("checkbox", { name: /^Chọn / }).filter({ visible: true });
  const strip = p.locator('[data-slot="send-strip"][data-place="strip"]');
  for (let i = 1; i < 10; i += 1) {
    const name = await boxes.nth(i).getAttribute("aria-label");
    await boxes.nth(i).click();
    await p.waitForTimeout(600);
    const off = await strip.getByRole("button", { name: /Gửi cho khách/ }).isDisabled();
    log.push(`note s3 tick ${i} «${name}» send disabled=${off}`);
    if (!off) break;
    await boxes.nth(i).click();
    await p.waitForTimeout(300);
  }
  await strip.getByRole("button", { name: /Gửi cho khách/ }).click();
  const cp = p.locator('[data-slot="copy-panel"]').filter({ visible: true });
  await cp.waitFor();
  await p.waitForTimeout(1200);
  const ta = p.locator("#copy-message");
  if ((await ta.count()) === 0) await p.locator('[data-slot="copy-message"] button').click();
  await ta.click();
  await p.keyboard.press("End");
  await ta.pressSequentially(" [Tên] sửa lời");
  ok("s3 message edited", (await ta.inputValue()).includes("sửa lời"));
  await p.waitForTimeout(600);
  await p.getByRole("button", { name: "Bỏ chọn", exact: true }).filter({ visible: true }).first().click();
  await checkQuestion(p, "s3");
  await p.screenshot({ path: DIR + "E11-step4.png" });
  ok("s3 input still there behind question", (await ta.inputValue()).includes("sửa lời"));
});
await browser.close();
writeFileSync(DIR + "E11-network.txt", net.join("\n") + "\n");
console.log(log.join("\n"));
console.log("--- net (non-ok)");
console.log(net.filter((l) => /console-error|pageerror|failed|status [45]\d\d| fetch | xhr /.test(l)).join("\n") || "none");
console.log("net lines", net.length);
