// Row VP12 (may-giu-nut), AC-8: exceptions of the screen register and the list of known drifts, on the real reading
// (tests/e2e/may-giu-nut.mau.json) and the real lists. A finding an entry covers is not red and the report says why;
// a list entry with no reason, pointing at a roadmap row that does not exist or is done, or covering nothing any more
// is red. The register reader (tools/coverage_matrix/registry.py) refuses an exception that is not {nut, ly_do}.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { docMau, manChuaDi, phanXu, xetLuat, type Lech, type NgoaiLe } from "./e2e/nut-cho-luat";
import { docLech, docNgoaiLe, ROOT, TEP_MAU, trangThaiHang } from "./e2e/nut-cho-so";

const NUTS = docMau(readFileSync(join(ROOT, TEP_MAU), "utf8")).nut;
const FOUND = xetLuat(NUTS);
const PHAM = { lan: "khong-phien", di: new Set(NUTS.map((n) => `${n.man}|${n.vai}|${n.kho}`)) };
const STATE = trangThaiHang();

describe("AC-8 ngoai le va danh sach lech", () => {
  it("on the real reading every finding is covered, with its reason or its roadmap row", () => {
    const result = phanXu(FOUND, docNgoaiLe(), docLech(), STATE, PHAM);
    expect(result.do.map((l) => l.thong_diep)).toEqual([]);
    expect(result.so).toEqual([]);
    expect(result.bo_qua.length).toBeGreaterThan(0);
    for (const l of result.bo_qua) expect(l.vi).toMatch(/^(ngoai le: \S|lech, hang \S)/);
  });

  const finding = FOUND[0]!;
  const exception: NgoaiLe = { man: finding.man, nut: finding.ten, ly_do: "ly do" };
  const drift: Lech = { man: finding.man, ten: finding.ten, luat: finding.luat, hang: "VP13" };

  it("break: an exception with an empty reason", () => {
    expect(phanXu([finding], [{ ...exception, ly_do: " " }], [], STATE, PHAM).so).toContain(
      `ngoai le thieu ly do: ${finding.man} ${finding.ten}`,
    );
  });
  it("break: a drift pointing at a row the roadmap does not have", () => {
    expect(phanXu([finding], [], [{ ...drift, hang: "ZZ9" }], STATE, PHAM).so).toContain(
      "lech tro ma khong co: ZZ9",
    );
  });
  it("break: a drift pointing at a row that is done", () => {
    // Row 1y's loop is signed off.
    expect(STATE("1y")).toBe("xong");
    expect(phanXu([finding], [], [{ ...drift, hang: "1y" }], STATE, PHAM).so).toContainEqual(
      expect.stringMatching(/^lech tro hang da xong: 1y /),
    );
  });
  it("break: a drift that covers no finding any more", () => {
    expect(phanXu([], [], [drift], STATE, PHAM).so).toEqual([
      `go khoi danh sach: lech ${drift.man} ${drift.ten} ${drift.luat}`,
    ]);
  });
  it("break: an exception that covers no button any more", () => {
    expect(phanXu([], [exception], [], STATE, PHAM).so).toEqual([
      `go khoi danh sach: ngoai le ${exception.man} ${exception.nut}`,
    ]);
  });
  it("control: an entry outside what the run walked is not called stale", () => {
    expect(
      phanXu([], [{ ...exception, man: "khong-di" }], [{ ...drift, man: "khong-di" }], STATE, PHAM)
        .so,
    ).toEqual([]);
  });

  it("control: an exception of one lane neither excuses nor goes stale in the other lane", () => {
    const sample: NgoaiLe = { ...exception, lan: "khong-phien" };
    const other = { ...PHAM, lan: "co-phien" };
    const result = phanXu([finding], [sample], [], STATE, other);
    expect(result.do.map((l) => l.thong_diep)).toEqual([finding.thong_diep]);
    expect(result.so).toEqual([]);
    expect(phanXu([finding], [sample], [], STATE, PHAM).do).toEqual([]);
  });

  it("the register reader refuses an exception that is not {nut, ly_do}", () => {
    const problems = (value: unknown) =>
      JSON.parse(
        execFileSync(
          "python3",
          [
            "-c",
            "import json,sys; sys.path[:0]=['tools/coverage_matrix','tools']; from registry import exception_problems; print(json.dumps(exception_problems('screen x', json.loads(sys.argv[1]))))",
            JSON.stringify(value),
          ],
          { cwd: ROOT, encoding: "utf8" },
        ),
      ) as string[];
    const shape = "design/screens.yaml: screen x: nut_ngoai_le must be a list of {nut, ly_do}";
    expect(problems([{ nut: "A" }])).toEqual([shape]);
    expect(problems({ nut: "A", ly_do: "B" })).toEqual([shape]);
    expect(problems([{ nut: "A", ly_do: "B", khac: 1 }])).toEqual([shape]);
    expect(problems([{ nut: "A", ly_do: "B", luat: "ngoai cho", kho: "360" }])).toEqual([]);
    expect(problems([{ nut: "A", ly_do: "B", lan: "khong-phien" }])).toEqual([]);
    expect(problems([{ nut: "A", ly_do: "B", lan: 1 }])).toEqual([shape]);
  });
});

describe("AC-2 tu kiem man da di", () => {
  const built = ["inventory", "today", "proto"];
  const reason = (id: string) => id === "proto";
  it("break: a built screen the run did not record is red by name", () => {
    expect(manChuaDi(built, new Set(["inventory"]), reason)).toEqual(["man built chua di: today"]);
  });
  it("control: every built screen recorded, or left out with a reason, is not red", () => {
    expect(manChuaDi(built, new Set(["inventory", "today"]), reason)).toEqual([]);
  });
});
