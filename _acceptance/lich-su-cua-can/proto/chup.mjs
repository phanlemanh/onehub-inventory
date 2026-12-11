import { chromium } from "playwright";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2300, height: 900 } });
await p.goto("file:///Users/manhphan/dev/onehub-inventory/.claude/worktrees/heuristic-blackwell-e3c4aa/_acceptance/lich-su-cua-can/proto/ba-loi.html"); await p.screenshot({ path: "/Users/manhphan/dev/onehub-inventory/.claude/worktrees/heuristic-blackwell-e3c4aa/_acceptance/lich-su-cua-can/proto/ba-loi.png", fullPage: true });
await p.click("[data-v=A360] button"); await p.screenshot({ path: "/Users/manhphan/dev/onehub-inventory/.claude/worktrees/heuristic-blackwell-e3c4aa/_acceptance/lich-su-cua-can/proto/ba-loi-mo.png", fullPage: true });
await b.close();
