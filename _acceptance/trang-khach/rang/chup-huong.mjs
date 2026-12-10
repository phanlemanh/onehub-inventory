// Capture the row 17 scope-gate directions side by side (360, 414; light and dark). Usage: node chup-huong.mjs <base url> <out dir>
import { chromium } from "@playwright/test";
const [base, out] = process.argv.slice(2);
const shots = [
  ["loi-a-danh-sach", "/s/proto/a"],
  ["loi-b-danh-sach", "/s/proto/b"],
  ["chi-tiet-dai-anh", "/s/proto/a?can=1"],
  ["chi-tiet-anh-doc", "/s/proto/a?can=1&kieu=doc"],
  ["khong-mo-duoc", "/s/proto/a?trang=khong-mo"],
];
const browser = await chromium.launch();
for (const scheme of ["light", "dark"]) {
  for (const w of [360, 414]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const [name, path] of shots) {
      if (scheme === "dark" && !name.startsWith("loi-")) continue;
      await page.goto(base + path, { waitUntil: "networkidle" });
      const suffix = scheme === "dark" ? "-toi" : "";
      await page.screenshot({ path: `${out}/${name}${suffix}-${w}.png` });
    }
    await ctx.close();
  }
}
await browser.close();
console.log("done");
