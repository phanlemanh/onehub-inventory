// The warm-up of the browser tests' dev server (VP11-2): which addresses it asks for, read from the app's route files
// and the tests, and what the build reporter counts. The warm-up itself runs in a browser, in make e2e.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { CACHE_ROOT, OWNER_FILE } from "./e2e-db/don-dung-tam";
import { demDong } from "./e2e/gac-bien-dich";
import {
  bieuThuc,
  danhSachLamNong,
  diaChi,
  KHONG_CO,
  lamNongMot,
  luotKhacDangChay,
  THAY_THE,
  tuyenTuApp,
} from "./e2e/lam-nong";
import { tempDir } from "./support/temp-dir";

function put(
  root: string,
  rel: string,
  text = "export default function P() { return null; }\n",
): void {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

describe("tuyenTuApp", () => {
  it("reads one route per page or route file, drops route groups and private folders, sorted", () => {
    const app = join(tempDir("lam-nong-"), "src", "app");
    put(app, "layout.tsx");
    put(app, "not-found.tsx");
    put(app, "(app)/page.tsx");
    put(app, "(app)/inventory/page.tsx");
    put(app, "(app)/inventory/loading.tsx");
    put(app, "(app)/proto/[slug]/page.tsx");
    put(app, "(app)/_parts/page.tsx");
    put(app, "login/page.tsx");
    put(app, "api/v1/listings/[id]/route.ts");
    expect(tuyenTuApp(app)).toEqual([
      { mau: "/", loai: "page" },
      { mau: "/api/v1/listings/[id]", loai: "api" },
      { mau: "/inventory", loai: "page" },
      { mau: "/login", loai: "page" },
      { mau: "/proto/[slug]", loai: "page" },
    ]);
  });

  it("finds every page of this repository, a new one included without editing a list", () => {
    const pages = tuyenTuApp(join(process.cwd(), "src", "app"))
      .filter((r) => r.loai === "page")
      .map((r) => r.mau);
    expect(pages).toContain("/inventory");
    expect(pages).toContain("/login");
    expect(pages).toContain("/proto/[slug]");
  });
});

describe("diaChi", () => {
  it("keeps a pattern without a parameter as it is", () => {
    expect(diaChi("/inventory", [])).toBe("/inventory");
  });

  it("takes the first address of that shape the tests write", () => {
    const sources = [
      'await page.goto("/inventory?r=1");',
      'const PROTO = "/proto/khung-va-giao-dien";',
      'await page.goto("/proto/ho-so-can?x=1");',
    ];
    expect(diaChi("/proto/[slug]", sources)).toBe("/proto/khung-va-giao-dien");
  });

  it("does not take an address with more segments, or a template string, as a value", () => {
    const sources = ['"/proto/a/b"', "`/proto/${slug}`"];
    expect(diaChi("/proto/[slug]", sources)).toBe(`/proto/${THAY_THE}`);
  });

  it("puts the stand-in in every parameter when no test opens the route", () => {
    expect(diaChi("/api/v1/company-layer/[part]/[id]/retire", [])).toBe(
      `/api/v1/company-layer/${THAY_THE}/${THAY_THE}/retire`,
    );
  });
});

describe("bieuThuc", () => {
  it("matches one segment for [x], one or more for [...x], none or more for [[...x]]", () => {
    expect(bieuThuc("/a/[x]").test("/a/b")).toBe(true);
    expect(bieuThuc("/a/[x]").test("/a/b/c")).toBe(false);
    expect(bieuThuc("/a/[...x]").test("/a/b/c")).toBe(true);
    expect(bieuThuc("/a/[...x]").test("/a/")).toBe(false);
    expect(bieuThuc("/a/[[...x]]").test("/a/")).toBe(true);
  });
});

describe("danhSachLamNong", () => {
  it("lists every page of this repository with a value for its parameters, then an address no route answers", () => {
    const { trang, api } = danhSachLamNong(process.cwd());
    expect(trang.at(-1)).toBe(KHONG_CO);
    expect(trang.some((p) => p.includes("["))).toBe(false);
    expect(api.some((p) => p.includes("["))).toBe(false);
    expect(trang).toContain("/inventory");
    expect(api).toContain("/api/v1/health");
  });
});

describe("lamNongMot", () => {
  it("names an address that fails twice, with the reason, and does not throw", async () => {
    let calls = 0;
    const why = await lamNongMot("/nhap-tep", () => {
      calls += 1;
      return Promise.reject(new Error("page.goto: net::ERR_ABORTED at /nhap-tep\nCall log: ..."));
    });
    expect(calls).toBe(2);
    expect(why).toBe("/nhap-tep: page.goto: net::ERR_ABORTED at /nhap-tep");
  });

  it("is quiet when the second ask succeeds, and asks once when the first does", async () => {
    let calls = 0;
    const flaky = () => (++calls === 1 ? Promise.reject(new Error("aborted")) : Promise.resolve());
    expect(await lamNongMot("/a", flaky)).toBeNull();
    expect(calls).toBe(2);
    calls = 0;
    expect(await lamNongMot("/b", () => (++calls, Promise.resolve()))).toBeNull();
    expect(calls).toBe(1);
  });
});

describe("luotKhacDangChay", () => {
  /** A run folder of `base` under `root`, owned by `pid` (no owner file when pid is null). */
  function luot(root: string, base: string, run: string, pid: number | null): void {
    const dir = join(root, CACHE_ROOT, base, run);
    mkdirSync(dir, { recursive: true });
    if (pid !== null) writeFileSync(join(dir, OWNER_FILE), `${pid}\n`);
  }

  it("names the live runs of both configurations other than this one; a dead or unowned folder is not a run", () => {
    const root = tempDir("lam-nong-luot-");
    luot(root, "onehub-e2e", "self", 100);
    luot(root, "onehub-e2e", "song", 200);
    luot(root, "onehub-e2e", "chet", 300);
    luot(root, "onehub-e2e", "khong-chu", null);
    luot(root, "onehub-e2e-db", "db-song", 400);
    luot(root, "onehub-khac", "khac", 500);
    const live = new Set([100, 200, 400, 500]);
    expect(luotKhacDangChay(root, 100, (pid) => live.has(pid))).toEqual([
      "onehub-e2e/song",
      "onehub-e2e-db/db-song",
    ]);
  });

  it("is empty when this run is alone, and when no run folder exists yet", () => {
    const root = tempDir("lam-nong-luot-");
    expect(luotKhacDangChay(root, 100, () => true)).toEqual([]);
    luot(root, "onehub-e2e", "self", 100);
    expect(luotKhacDangChay(root, 100, () => true)).toEqual([]);
  });

  it("break: counting this run's own folder would make a lone run skip its warm-up", () => {
    const root = tempDir("lam-nong-luot-");
    luot(root, "onehub-e2e", "self", 100);
    expect(luotKhacDangChay(root, 999, () => true)).toEqual(["onehub-e2e/self"]);
  });
});

describe("demDong", () => {
  it("counts the dev server's build lines and full reload lines, not its other lines", () => {
    const text = [
      "[WebServer]  ○ Compiling /inventory ...",
      "[WebServer]  ✓ Compiled in 812ms",
      "[WebServer]  ⚠ Fast Refresh had to perform a full reload due to a runtime error.",
      "[WebServer]  ✓ Ready in 1.2s",
      "[WebServer] [browser] Uncaught Error: pha thu",
    ].join("\n");
    expect(demDong(text)).toEqual({ bienDich: 2, taiLai: 1 });
  });
});
