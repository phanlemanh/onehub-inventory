// Every write door of /api/v1 is known to compare the tab's owner, or says why it does not (record trang-cu-khong-ghi-nham,
// AC-4). The doors are read from the tree, so a new route turns this red with its name.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { API_ROOT, CHECKED, EXEMPT, INBOX, writeDoors, writingMethods } from "./support/cua-ghi";
import { tempDir } from "./support/temp-dir";

const listed = [...CHECKED, ...INBOX, ...Object.keys(EXEMPT)];
/** Doors of the tree nobody has decided about, and lines of the list with no door behind them. */
const strangers = (doors: readonly string[]) => ({
  undecided: doors.filter((d) => !listed.includes(d)),
  gone: listed.filter((d) => !doors.includes(d)),
});

describe("write doors of /api/v1", () => {
  it("are all in the list, each once, and the list has no door that is gone", () => {
    const doors = writeDoors();
    expect(strangers(doors)).toEqual({ undecided: [], gone: [] });
    expect(new Set(listed).size).toBe(listed.length);
    // 40 routes in scope, 19 of the inbox, 5 exempt: the numbers of the contract, on main with ZL-8a. Row ZL-8 adds two to the
    // inbox: the buyers units can go to, and the units sent to one of them, 19 → 21.
    const routes = (of: readonly string[]) => new Set(of.map((d) => d.split(" ")[1])).size;
    expect([routes(CHECKED), routes(INBOX), routes(Object.keys(EXEMPT))]).toEqual([40, 21, 5]);
  });

  it("break: a new route is named, however its method is exported", () => {
    const root = tempDir("cua-ghi-");
    const plant = (route: string, text: string) => {
      mkdirSync(join(root, route), { recursive: true });
      writeFileSync(join(root, route, "route.ts"), text);
    };
    plant("moi-mot", "export async function POST() {}");
    plant("moi-hai", "export const PUT = handler;");
    plant("moi-ba", "const x = 1; export { x as DELETE };");
    plant("moi-bon", 'export { PATCH } from "../moi-hai/route";');
    plant("chi-doc", "export function GET() {}");
    expect(strangers(writeDoors(root)).undecided).toEqual([
      "DELETE moi-ba",
      "PATCH moi-bon",
      "POST moi-mot",
      "PUT moi-hai",
    ]);
    expect(() => writingMethods("a/route.ts", 'export * from "./b";')).toThrow("a/route.ts");
  });

  it("reads the real tree", () => {
    expect(API_ROOT).toBe("src/app/api/v1");
    expect(writeDoors().length).toBeGreaterThan(60);
  });
});

/** Where the code says «nobody is signed in» of its own; a table that turns the word into 401 says nothing by itself. */
const SAYS_401 = /(?:return |error\()"unauthenticated"|status: 401|new Response\([^)]*401/;
const saying401 = (files: readonly (readonly [string, string])[]) =>
  files.filter(([, text]) => SAYS_401.test(text)).map(([file]) => file);

describe("a 401 of a write door", () => {
  // The page takes a 401 while somebody works in a company for a tab of somebody else (src/modules/identity/tab-calls.ts). That
  // holds as long as only the doors say it: for want of a session in a company, or for the mark. A door that says 401 for a
  // reason of its own would bring up the wrong words, so it uses another status.
  const DOORS = ["action-door.ts", "handover-http.ts", "http.ts", "members-http.ts"].map(
    (file) => `src/modules/identity/${file}`,
  );
  /** Opened by a key of its own, not by a session; no page calls it. */
  const SERVICE = "src/modules/messaging/service-http.ts";

  it("is said by the doors alone", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" })
      .map((file) => `src/${file}`)
      .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
      .map((file) => [file, readFileSync(file, "utf8")] as const);
    expect(saying401(files).sort()).toEqual([...DOORS, SERVICE].sort());
  });

  it("break: a door with a 401 of its own is named, however it says so", () => {
    for (const text of [
      'return error("unauthenticated");',
      'return "unauthenticated";',
      "return Response.json({}, { status: 401 });",
      "return new Response(null, { status: 401 });",
    ])
      expect(saying401([["src/x.ts", text]]), text).toEqual(["src/x.ts"]);
    expect(saying401([["src/x.ts", "const STATUS = { unauthenticated: 401 };"]])).toEqual([]);
  });
});
