// @vitest-environment jsdom
// Row ZL-8a, AC-2 (ST-inbox-khach-vua-gop): the reminder over the write box after two contacts were made one.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { MergeNotice } from "./merge-notice";

afterEach(cleanup);
const MERGE = { at: "2026-12-24T03:00:00.000Z", by: "[Tên] T" };

it("says when, who, and the last three digits that found this person", () => {
  render(<MergeNotice merge={{ ...MERGE, tail: "011" }} />);
  expect(screen.getByRole("status").textContent).toBe(
    "Gộp từ hai liên hệ ngày 24/12, [Tên] T gộp. Tìm ra người này bằng số đuôi 011. Chưa chắc là khách của bạn thì gọi trước.",
  );
});

it("an admin reads no digit of the number", () => {
  render(<MergeNotice merge={MERGE} />);
  expect(screen.getByRole("status").textContent).toBe(
    "Gộp từ hai liên hệ ngày 24/12, [Tên] T gộp. Chưa chắc là khách của bạn thì gọi trước.",
  );
});

it("only reminds: there is nothing in it to press or to close", () => {
  render(<MergeNotice merge={MERGE} />);
  expect(screen.queryByRole("button")).toBeNull();
});
