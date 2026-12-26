// @vitest-environment jsdom
// Row VP12 (may-giu-nut), AC-9: the «…» of a row, a framed-list row and a fee item reads «Việc với <tên bản ghi>», as its
// accessible name and as its hover hint, by the «…» rule of design/behaviors.md (decision 0061 gives the change to VP12).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ActionPermissionProvider } from "../src/components/candidate/action-permission";
import { GRID_COPY } from "../src/components/candidate/grid-copy";
import { RowActions } from "../src/components/candidate/row-actions";
import { FEE_COPY } from "../src/modules/company-config/ui/fee-copy";
import { moreNameProblem } from "./e2e/nut-cho-luat";

afterEach(() => cleanup());

const ROOT = join(import.meta.dirname, "..");

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) sources(path, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(path);
  }
  return out;
}

describe("AC-9 ten «…»", () => {
  it("a row «…» without its own name reads and hints «Việc với <title>»", () => {
    render(
      <ActionPermissionProvider permitted={() => true}>
        <RowActions
          actions={[{ action: "updateListing", label: "Đổi giá", onSelect: () => {} }]}
          mine
          title="căn 0905"
        />
      </ActionPermissionProvider>,
    );
    const button = screen.getByRole("button", { name: "Việc với căn 0905" });
    expect(button.getAttribute("title"), "thieu chu goi y").toBe("Việc với căn 0905");
    expect(moreNameProblem("Việc với căn 0905", "căn 0905")).toBeNull();
  });

  it("the fee item «…» reads «Việc với <tên khoản>»", () => {
    expect(FEE_COPY.more("Phí môi giới")).toBe("Việc với Phí môi giới");
    const part = readFileSync(join(ROOT, "src/modules/company-config/ui/fee-part.tsx"), "utf8");
    expect(part, "fee «…» hint").toMatch(/<RowActions[^>]*\bname=\{C\.more\(name\)\}/);
  });

  it("no source file of the product still says «Việc khác»", () => {
    const left = sources(join(ROOT, "src")).filter((f) =>
      readFileSync(f, "utf8").includes("Việc khác"),
    );
    expect(left, "con «Việc khác»").toEqual([]);
  });

  it("break: the old wording is red with the pinned message", () => {
    const old = (title: string) => `Việc khác — ${title}`;
    expect(moreNameProblem(old("X"), "X")).toBe("ten «…» sai: Việc khác — X");
    expect(moreNameProblem(GRID_COPY.rowActions.more("X"), "X")).toBeNull();
  });
});
