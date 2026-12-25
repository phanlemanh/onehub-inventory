// Row NQ-B: the table of what holds each text box while its save is on its way names every text box of the product.
// It counts boxes a person types in; choice boxes, choice buttons and keys are held by the cases of page.test.tsx and
// owner.test.tsx.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ROOT } from "./copy-of-src";

const RECORD = join(ROOT, "_acceptance/canh-mot-khoi-mot-kieu");
const count = (...args: string[]) =>
  spawnSync(process.execPath, [join(RECORD, "rang/o-go.mjs"), ...args], { encoding: "utf8" });

describe("the table of text boxes while they save", () => {
  it("has every text box of the source, file by file", () => {
    const { status, stdout, stderr } = count();
    expect(stderr).toBe("");
    expect(stdout).toMatch(/^[1-9]\d* text boxes in [1-9]\d* files; the table is right$/m);
    expect(status).toBe(0);
  });
  it("is red by the name of a file it leaves out", () => {
    const table = readFileSync(join(RECORD, "o-go-dang-luu.md"), "utf8");
    const row = /^\| `(src\/[^`]+)`[^|]*\| (\d+) \|.*\n/m.exec(table)!;
    const short = join(mkdtempSync(join(tmpdir(), "o-go-")), "table.md");
    writeFileSync(short, table.replace(row[0], ""));
    const { status, stderr } = count("--bang", short);
    expect(stderr).toContain(`${row[1]}: `);
    expect(status).toBe(1);
  });
});
