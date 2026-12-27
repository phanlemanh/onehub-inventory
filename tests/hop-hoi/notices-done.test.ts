// Row hop-hoi-mot-cach-tra-loi: no test file of this row takes its page down while the library of the notices still has a
// timer on it (notices-done.ts).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { LIBRARY_KEEPS_MS, noticesDone } from "./notices-done";

const HERE = join(process.cwd(), "tests/hop-hoi");
const FILES = readdirSync(HERE).filter((name) => name.endsWith(".test.tsx"));
const read = (name: string) => readFileSync(join(HERE, name), "utf8");
/** Real notices: drawn here, or by the screens of boxes.tsx. */
const draws = (text: string) => /<(Toaster|NoticeRegions)\b|from "\.\/boxes"/.test(text);
const waits = (text: string) => /^afterAll\(noticesDone\);$/m.test(text);
const early = (files: Record<string, string>) =>
  Object.entries(files)
    .filter(([, text]) => draws(text) && !waits(text))
    .map(([name]) => name);

describe("notices-done", () => {
  const now = Object.fromEntries(FILES.map((name) => [name, read(name)]));
  it("every file that draws real notices waits for the library before its page goes", () => {
    expect(Object.values(now).filter(draws).length).toBeGreaterThan(5);
    expect(early(now), "a page taken down under the library's timer").toEqual([]);
  });
  it("a file that forgets is named", () => {
    const name = "notice-regions.test.tsx";
    const forgets = { ...now, [name]: now[name]!.replace("afterAll(noticesDone);", "") };
    expect(early(forgets)).toEqual([name]);
  });
  it("the library keeps a notice no longer than that", () => {
    const library = readFileSync("node_modules/sonner/dist/index.mjs", "utf8");
    expect(/const TIME_BEFORE_UNMOUNT = (\d+);/.exec(library)?.[1]).toBe(String(LIBRARY_KEEPS_MS));
  });
  it("comes after a timer of the library set just before, on a machine that stands still for longer than both", async () => {
    const order: string[] = [];
    setTimeout(() => order.push("library"), LIBRARY_KEEPS_MS);
    const done = noticesDone().then(() => order.push("page down"));
    for (const until = performance.now() + 400; performance.now() < until;);
    await done;
    expect(order).toEqual(["library", "page down"]);
  });
});
