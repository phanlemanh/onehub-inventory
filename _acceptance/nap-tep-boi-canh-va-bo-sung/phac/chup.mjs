import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const b = await chromium.launch();
const base = "http://127.0.0.1:3481/proto/nap-tep-boi-canh-va-bo-sung";
const shots = [["b1-hoi",1440,"ca=hoi"],["b1-chac",1440,"ca=chac"],["b1-nho",1440,"ca=nho"],["b1-nhieu",1440,"ca=nhieu"],["b1-trong",1440,"ca=trong"],["b2",1440,"buoc=2"],["b4",1440,"buoc=4"],["b1-hoi-1024",1024,"ca=hoi"],["b2-1024",1024,"buoc=2"],["b1-hoi-toi",1440,"ca=hoi","dark"],["b1-360",360,"ca=hoi"]];
await Promise.all(shots.map(async ([n,w,q,scheme]) => {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, colorScheme: scheme ?? "light" });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type()==="error" && errs.push(m.text().slice(0,200)));
  await p.goto(`${base}?${q}`, { waitUntil: "networkidle", timeout: 90000 });
  await p.screenshot({ path: `${out}/${n}.png` });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(n, "overflow", over, "title", await p.title(), errs.length ? errs : "");
}));
await b.close();
