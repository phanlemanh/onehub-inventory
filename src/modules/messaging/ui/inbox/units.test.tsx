// @vitest-environment jsdom
// Row ZL-2: the units beside a conversation, read only; each opens its record.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";
import type { KeptUnit } from "@/modules/listings";

import { INBOX_COPY } from "./copy";
import { KeptUnits } from "./units";

afterEach(cleanup);
const NOW = new Date("2026-12-24T05:00:00.000Z");
const unit = (more: Partial<KeptUnit> = {}): KeptUnit => ({
  listingId: "00000000-0000-4000-8000-000000000001",
  unitCode: "SA5 12.08",
  status: "Active",
  listPrice: 3_250_000_000,
  lastConfirmedAt: "2026-12-10T03:00:00.000Z",
  ...more,
});

it("shows the code, the status, the price and how long ago it was confirmed", () => {
  const { container } = render(<KeptUnits units={[unit()]} now={NOW} />);
  for (const words of ["SA5 12.08", LABELS.StatusActive.pref, "3,25 tỷ", "14 ngày trước"])
    expect(container.textContent).toContain(words);
  expect(screen.getByRole("link").getAttribute("href")).toBe(
    "/inventory?record=00000000-0000-4000-8000-000000000001",
  );
  expect(screen.queryByRole("button")).toBeNull();
});

it.each([
  ["2026-12-24T01:00:00.000Z", LABELS.Today.pref.toLocaleLowerCase("vi")],
  ["2026-12-23T01:00:00.000Z", "hôm qua"],
])("confirmed %s: %s", (lastConfirmedAt, words) => {
  const { container } = render(<KeptUnits units={[unit({ lastConfirmedAt })]} now={NOW} />);
  expect(container.textContent).toContain(words);
});

it("says what is not known instead of leaving it empty", () => {
  const { container } = render(
    <KeptUnits
      units={[unit({ listPrice: null, lastConfirmedAt: null, unitCode: "" })]}
      now={NOW}
    />,
  );
  expect(container.textContent).toContain(INBOX_COPY.noPrice);
  expect(container.textContent).toContain(INBOX_COPY.notConfirmed);
  expect(container.textContent).toContain(INBOX_COPY.noCode);
});
