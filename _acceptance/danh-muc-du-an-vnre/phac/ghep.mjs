// One picture per question, from the pictures of chup.mjs. Usage: node _acceptance/danh-muc-du-an-vnre/phac/ghep.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const OUT = dirname(fileURLToPath(import.meta.url));
const src = (n) => `data:image/png;base64,${readFileSync(join(OUT, `${n}.png`)).toString("base64")}`;
const cell = (n, words, w) => `<figure style="width:${w}px"><img src="${src(n)}"><figcaption>${words}</figcaption></figure>`;
const row = (title, cells) => `<h1>${title}</h1><div>${cells.join("")}</div>`;
const html = `<style>body{font:15px/21px Inter,system-ui;margin:24px;width:1500px}h1{font-size:19px;margin:18px 0 10px}
div{display:flex;gap:18px;align-items:flex-start}figure{margin:0}img{width:100%;border:1px solid rgb(217 219 223);border-radius:8px}</style>
${row("Lối A (khuyên): phần «Dự án chờ khớp» riêng, mỗi dự án một dòng, gỡ nối ngay ở dòng", [
  cell("a-1-danh-sach", "Danh sách dự án sàn tự tạo", 620), cell("a-3-da-noi", "Sau khi nối: 12 căn chuyển, còn nút «Gỡ nối»", 620), cell("a-dien-thoai", "Điện thoại", 200)])}
${row("Lối B: nút «Nối cả dự án» ở từng căn trong «Căn chờ khớp»", [
  cell("b-1-danh-sach", "Mỗi căn của dự án lặp lại một nút", 620), cell("b-2-da-noi", "Sau khi nối: không còn chỗ để gỡ", 620)])}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1548, height: 900 }, deviceScaleFactor: 1.5 });
await page.setContent(html);
await page.screenshot({ path: join(OUT, "../figures/hoi-2-hai-loi.png"), fullPage: true });
await browser.close();
