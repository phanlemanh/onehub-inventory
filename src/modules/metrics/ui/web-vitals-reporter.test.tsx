// @vitest-environment jsdom
// Row 20a (cwv-nguoi-dung-that), AC-1 and AC-5 at component level: the reporter draws nothing, sends one batch on the
// first hide, and a send that fails changes nothing on the page.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Report = (m: { id: string; name: string; value: number }) => void;
const hook = vi.hoisted(() => ({ report: undefined as Report | undefined }));
vi.mock("next/web-vitals", () => ({
  useReportWebVitals: (fn: Report) => {
    hook.report = fn;
  },
}));
const toast = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast }));
// CWV_PHA=toast-khi-hong (rang/chay.sh E5-do): the batch shows a notice when its send fails, as a reporter that
// tells the person would; the AC-5 case must go red with «man doi khi gui hong».
vi.mock("../web-vitals-batch", async (real) => {
  const mod = await real<typeof import("../web-vitals-batch")>();
  if (process.env["CWV_PHA"] !== "toast-khi-hong") return mod;
  return {
    ...mod,
    createWebVitalsBatch: () => {
      const b = mod.createWebVitalsBatch();
      return {
        add: b.add.bind(b),
        flush: (port: import("../web-vitals-batch").SendPort) => {
          if (!b.sent)
            try {
              port.sendBeacon?.("/api/v1/web-vitals", new Blob());
            } catch {
              toast("Không gửi được số đo");
            }
          b.flush(port);
        },
        get sent() {
          return b.sent;
        },
      };
    },
  };
});

import { WebVitalsReporter } from "./web-vitals-reporter";

function hide() {
  Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
  document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
}
function show() {
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
  document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
}

let beacon: ReturnType<typeof vi.fn>;
beforeEach(() => {
  beacon = vi.fn(() => true);
  Object.defineProperty(navigator, "sendBeacon", {
    value: beacon,
    configurable: true,
    writable: true,
  });
  toast.mockReset();
});
afterEach(() => {
  cleanup();
  show();
});

describe("WebVitalsReporter", () => {
  it("draws nothing and sends one batch on the first hide; hide, show, hide sends once", () => {
    const { container } = render(<WebVitalsReporter />);
    expect(container.innerHTML).toBe("");
    hook.report?.({ id: "l1", name: "LCP", value: 900 });
    hide();
    show();
    hook.report?.({ id: "i1", name: "INP", value: 120 });
    hide();
    window.dispatchEvent(new Event("pagehide"));
    expect(beacon).toHaveBeenCalledTimes(1);
  });

  it("closing the tab fires hide and pagehide: still one batch", () => {
    render(<WebVitalsReporter />);
    hook.report?.({ id: "c1", name: "CLS", value: 0.02 });
    hide();
    window.dispatchEvent(new Event("pagehide"));
    expect(beacon).toHaveBeenCalledTimes(1);
  });

  it("man doi khi gui hong: a send that throws throws nothing back and shows nothing", () => {
    beacon.mockImplementation(() => {
      throw new Error("hỏng");
    });
    const { container } = render(<WebVitalsReporter />);
    hook.report?.({ id: "l1", name: "LCP", value: 900 });
    expect(() => hide()).not.toThrow();
    expect(toast, "man doi khi gui hong").not.toHaveBeenCalled();
    expect(container.innerHTML, "man doi khi gui hong").toBe("");
  });
});
