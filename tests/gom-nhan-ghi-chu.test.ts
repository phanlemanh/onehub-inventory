// @vitest-environment jsdom
// Row gom-nhan-ghi-chu (_acceptance/gom-nhan-ghi-chu): the note word moves from six hard-coded places of src/ to three
// concepts of ontology/labels.yaml (Note, OwnerCallNote, ReportUnitErrorBasis), and nothing a user reads changes. The
// expected words below are written out as main had them, never read back from LABELS: a changed label turns them red.
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { FrameShowcase } from "@/app/(app)/proto/[slug]/frame-showcase";
import { ASK_COPY } from "@/modules/listings/ui/ask-copy";
import { CONTACTS_COPY } from "@/modules/contacts/ui/contacts-copy";
import { label } from "@/modules/company-config";
import { HEADER_PHRASES } from "@/modules/imports/known-words";
import { unitErrorReport, type UnitErrorReport } from "@/modules/listings/messages";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";

afterEach(cleanup);

const REPORT: UnitErrorReport = {
  reportLabel: "Báo sai",
  unitLabel: "Căn",
  unitNumber: "A-01",
  building: "Toà A",
  subdivision: "Phân khu 1",
  buildingLabel: "Toà",
  subdivisionLabel: "Phân khu",
  field: "Hướng",
  shown: "Đông",
  right: "Tây",
  basis: "",
};

describe("chu-nhu-cu", () => {
  it("chu-nhu-cu: call-mode-copy note field", () => {
    expect(CALL_MODE_COPY.note, "chu-nhu-cu: tên ô ghi chú cuộc gọi đổi chữ").toBe(
      "Ghi chú cuộc gọi",
    );
  });

  it("chu-nhu-cu: call-mode-copy length problem", () => {
    expect(
      CALL_MODE_COPY.problem("note", (c) => label(c), ""),
      "chu-nhu-cu: lỗi độ dài đổi chữ",
    ).toBe("Ghi chú dài quá 500 ký tự.");
  });

  it("chu-nhu-cu: contacts-copy erase reminder", () => {
    expect(CONTACTS_COPY.erase.notesReminder, "chu-nhu-cu: câu nhắc hộp xoá đổi chữ").toBe(
      "Ghi chú cuộc gọi không sửa hay xoá được, nên có thể còn tên hay số của người này.",
    );
  });

  it("chu-nhu-cu: ask-copy basis field", () => {
    expect(ASK_COPY.report.basis, "chu-nhu-cu: tên ô căn cứ đổi chữ").toBe("Ghi chú căn cứ");
  });

  it("chu-nhu-cu: messages basis line", () => {
    const withBasis = unitErrorReport({ ...REPORT, basis: "  Sổ hồng  " }).split("\n");
    expect(withBasis.at(-1), "chu-nhu-cu: dòng căn cứ của tin báo đổi chữ").toBe(
      "Ghi chú: Sổ hồng",
    );
    const without = unitErrorReport(REPORT);
    expect(without, "chu-nhu-cu: tin báo không căn cứ có dòng căn cứ").not.toContain("Ghi chú");
    expect(without.split("\n")).toHaveLength(6);
  });

  it("chu-nhu-cu: known-words note header", () => {
    expect(HEADER_PHRASES, "chu-nhu-cu: tiêu đề cột ghi chú đổi chữ").toContain("Ghi chú");
  });
});

describe("cua-cong-khai", () => {
  it("cua-cong-khai: the three concepts through the public door", () => {
    expect(label("Note" as never)).toBe("Ghi chú");
    expect(label("Note" as never, { overrides: { Note: "Ghi chú nội bộ" } as never })).toBe(
      "Ghi chú nội bộ",
    );
    expect(label("OwnerCallNote" as never)).toBe("Ghi chú cuộc gọi");
    expect(label("ReportUnitErrorBasis" as never)).toBe("Ghi chú căn cứ");
  });
});

describe("trang-mau", () => {
  it("trang-mau: the frame showcase keeps its sample field name", () => {
    render(createElement(FrameShowcase, { slug: "khung" }));
    const input = document.getElementById("frame-proto-note");
    expect(input).not.toBeNull();
    expect(screen.getByLabelText("Ghi chú thử")).toBe(input);
  });
});
