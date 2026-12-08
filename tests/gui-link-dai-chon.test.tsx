// @vitest-environment jsdom
// Row 16 (gui-link) E7: the selection strip of Inventory, in the words of the design doc's state table — «n căn đã chọn»,
// «k căn không gửi được», «Gửi cho khách (m)» with m the units that can go, «Bỏ chọn». Over 30 sendable units the send
// button says it is unavailable and the strip says «Một link tối đa 30 căn — bỏ bớt k căn.»; a press then opens nothing.
// No tick, no strip. A break pair: a strip that lets the 31st unit through is named.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readPick, type NotSendableWhy, type SendPick } from "../src/modules/sharing";
import { SEND_COPY, SendStrip } from "../src/modules/sharing/ui";

afterEach(cleanup);

const u = "căn";
const ids = (n: number, prefix = "x") => Array.from({ length: n }, (_, i) => `${prefix}${i}`);
const pickOf = (sendable: number, notSendable = 0) =>
  readPick([...ids(sendable), ...ids(notSendable, "n")], (id) =>
    id.startsWith("n") ? ("not-ready" as NotSendableWhy) : null,
  );

/** Draws the strip for a pick; returns what a press on «Gửi cho khách» did. */
function press(pick: SendPick): { sent: boolean } {
  const onSend = vi.fn();
  render(<SendStrip pick={pick} unitWord={u} onSend={onSend} onClear={() => {}} />);
  fireEvent.click(
    screen.getByRole("button", { name: SEND_COPY.sendToCustomer(pick.sendable.length) }),
  );
  return { sent: onSend.mock.calls.length === 1 };
}

/** What is wrong with the strip over the limit; empty when it holds the 31st unit back and says why. */
function limitProblems(pick: SendPick): string[] {
  const problems: string[] = [];
  const { sent } = press(pick);
  if (sent) problems.push("link accepted more than 30 units");
  const button = screen.getByRole("button", {
    name: SEND_COPY.sendToCustomer(pick.sendable.length),
  });
  if (button.getAttribute("aria-disabled") !== "true")
    problems.push("the send button does not say it is unavailable");
  if (!screen.queryByText("Một link tối đa 30 căn — bỏ bớt 1 căn."))
    problems.push("the strip does not say why");
  cleanup();
  return problems;
}

describe("the selection strip (E7)", () => {
  it("no tick, no strip", () => {
    render(<SendStrip pick={pickOf(0)} unitWord={u} onSend={() => {}} onClear={() => {}} />);
    expect(document.querySelector("[data-slot=send-strip]")).toBeNull();
  });

  it("counts the ticked units, names those that cannot go, and sends only those that can", () => {
    const onSend = vi.fn();
    const onClear = vi.fn();
    render(<SendStrip pick={pickOf(3, 1)} unitWord={u} onSend={onSend} onClear={onClear} />);
    expect(screen.getByRole("status").textContent).toBe("4 căn đã chọn1 căn không gửi được");
    fireEvent.click(screen.getByRole("button", { name: "Gửi cho khách (3)" }));
    expect(onSend).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ chọn" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.querySelector("[data-slot=send-strip-limit]")).toBeNull();
  });

  it("only units that cannot go: the button says it is unavailable", () => {
    expect(press(pickOf(0, 2)).sent).toBe(false);
  });

  it("30 sendable units go; 31 are held back with the reason", () => {
    expect(press(pickOf(30)).sent).toBe(true);
    cleanup();
    expect(limitProblems(pickOf(31))).toEqual([]);
  });

  it("break: a pick read without the limit is named", () => {
    const loose = readPick(ids(31), () => null, Infinity);
    expect(limitProblems(loose)).toContain("link accepted more than 30 units");
  });
});
