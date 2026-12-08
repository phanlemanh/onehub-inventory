// @vitest-environment jsdom
// The settings row of the «trang cài đặt» family (row IA-2): title and sentence on the left, value or control at the end,
// one frame for a group of rows. Each check is paired with the broken case it must catch.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "@/components/ui/button";

import { SettingsGroup, SettingsRow, SettingsValue } from "./settings-row";

afterEach(cleanup);

/** The row's parts in order: its words, then its control when it has one. */
function partsOf(row: Element): string[] {
  return [...row.children].map((c) =>
    c.getAttribute("data-part") === "control" ? "control" : "words",
  );
}

describe("SettingsRow (row IA-2)", () => {
  it("puts the title and sentence first and the control at the row's end", () => {
    render(
      <SettingsRow title="Tiêu đề mẫu" description="Câu mô tả." row="mau">
        <Button type="button">Sáng</Button>
      </SettingsRow>,
    );
    const row = document.querySelector('[data-slot="settings-row"]')!;
    expect(row.getAttribute("data-row")).toBe("mau");
    expect(partsOf(row)).toEqual(["words", "control"]);
    expect(screen.getByText("Câu mô tả.")).toBeTruthy();
    expect(row.querySelector('[data-part="control"]')!.textContent).toBe("Sáng");
  });

  it("a row that only shows has no control slot and no sentence left behind", () => {
    render(<SettingsRow title="Tên" />);
    const row = document.querySelector('[data-slot="settings-row"]')!;
    expect(partsOf(row)).toEqual(["words"]);
    expect(row.querySelector('[data-slot="item-description"]')).toBeNull();
  });

  it("a value is plain text that wraps instead of being cut", () => {
    render(
      <SettingsRow title="Email">
        <SettingsValue>nguoi-mau@example.test</SettingsValue>
      </SettingsRow>,
    );
    const value = document.querySelector('[data-slot="settings-value"]')!;
    expect(value.tagName).toBe("SPAN");
    expect(value.className).toContain("wrap-anywhere");
    expect(value.className).not.toMatch(/\btruncate\b|text-ellipsis/);
  });

  it("a group is one named frame holding its rows in order", () => {
    render(
      <SettingsGroup label="Nhóm mẫu">
        <SettingsRow title="Tên" />
        <SettingsRow title="Email" />
      </SettingsGroup>,
    );
    const group = screen.getByRole("group", { name: "Nhóm mẫu" });
    expect(group.getAttribute("data-slot")).toBe("settings-group");
    const titles = [...group.querySelectorAll('[data-slot="settings-row"]')].map(
      (r) => r.textContent,
    );
    expect(titles).toEqual(["Tên", "Email"]);
    // The group draws the frame; its rows do not draw one of their own.
    for (const r of group.querySelectorAll('[data-slot="settings-row"]'))
      expect(r.className).toContain("border-transparent");
  });

  it("a row alone draws its own frame", () => {
    render(<SettingsRow title="Tiêu đề mẫu" />);
    expect(document.querySelector('[data-slot="settings-row"]')!.className).toContain(
      "border-border",
    );
  });

  it("chiều đỏ: a control placed before the words is caught", () => {
    const row = document.createElement("div");
    row.innerHTML = '<div data-part="control"></div><div></div>';
    expect(partsOf(row)).not.toEqual(["words", "control"]);
  });
});
