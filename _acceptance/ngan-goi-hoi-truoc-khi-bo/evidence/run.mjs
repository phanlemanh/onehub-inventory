import { chromium } from "@playwright/test";
const D = process.argv[2];
const cases = [
  { tag: "1440-light", w: 1440, h: 900, scheme: "light", btn: /Ghi cuộc gọi/ },
  { tag: "360-dark", w: 360, h: 800, scheme: "dark", btn: /^Gọi · / },
];
const b = await chromium.launch();
const out = [];
const net = [];
let n = 0;
for (const c of cases) {
  const ctx = await b.newContext({ viewport: { width: c.w, height: c.h }, colorScheme: c.scheme });
  const page = await ctx.newPage();
  page.on("response", (r) => { if (r.url().startsWith("http://127.0.0.1:3470") && r.status() >= 400) net.push(`${c.tag} ${r.status()} ${r.url()}`); });
  page.on("requestfailed", (r) => net.push(`${c.tag} FAIL ${r.url()} ${r.failure()?.errorText}`));
  page.on("console", (m) => { if (m.type()==="error") net.push(`${c.tag} console ${m.text().slice(0,200)}`); });
  await page.goto("http://127.0.0.1:3470/?role=ListAgent");
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  const list = page.getByRole("list", { name: "Gọi chỉnh giá" });
  await list.getByRole("listitem").first().waitFor();
  const btn = list.getByRole("button", { name: c.btn }).first();
  await btn.click();
  const panel = page.locator('[data-slot="record-panel"], [role="dialog"]').filter({ visible: true }).first();
  await panel.waitFor();
  await page.waitForTimeout(800);
  const save = page.getByRole("button", { name: "Lưu" }).filter({ visible: true }).first();
  const dis0 = await save.isDisabled(); const ad = await save.getAttribute("aria-disabled");
  const op = await save.evaluate((e) => getComputedStyle(e).opacity);
  await save.click();
  await page.waitForTimeout(500);
  const hint = await page.getByText("Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu.").filter({ visible: true }).count();
  out.push(`${c.tag} step1 saveDisabled=${dis0} aria=${ad} opacity=${op} hintVisibleCount=${hint}`);
  await page.screenshot({ path: `${D}/E5-step1-${c.tag}.png` });
  await page.getByText("Hạ giá").filter({ visible: true }).first().click();
  const inp = page.locator('input:visible').filter({ hasNot: page.locator('[type=hidden]') });
  // price input: find visible text input in panel
  const price = page.getByRole("textbox").filter({ visible: true }).last();
  await price.fill("4,65 tỷ");
  await page.getByRole("button", { name: "Thôi" }).filter({ visible: true }).first().click();
  await page.waitForTimeout(600);
  const dlg = await page.getByText("Bỏ thay đổi?").filter({ visible: true }).count();
  const k1 = await page.getByRole("button", { name: "Bỏ thay đổi" }).filter({ visible: true }).count();
  const k2 = await page.getByRole("button", { name: "Ở lại" }).filter({ visible: true }).count();
  out.push(`${c.tag} step2 title=${dlg} discard=${k1} stay=${k2}`);
  await page.screenshot({ path: `${D}/E5-step2-${c.tag}.png` });
  await page.getByRole("button", { name: "Ở lại" }).filter({ visible: true }).first().click();
  await page.waitForTimeout(600);
  const val = await price.inputValue().catch(() => "n/a");
  const chk = await page.getByText("Hạ giá").filter({ visible: true }).count();
  out.push(`${c.tag} step3 priceValue=${val} hagiaVisible=${chk} dialogGone=${await page.getByText("Bỏ thay đổi?").filter({ visible: true }).count()}`);
  await page.screenshot({ path: `${D}/E5-step3-${c.tag}.png` });
  await ctx.close();
}
await b.close();
console.log(out.join("\n")); console.log("NET:\n" + net.join("\n"));
