// Row 20a (cwv-nguoi-dung-that), AC-1 and AC-5 at unit level: one batch per page load, sendBeacon then one keepalive
// fetch, a failed send never throws.
import { describe, expect, it, vi } from "vitest";

import { createWebVitalsBatch, sendOnce, WEB_VITALS_URL } from "./web-vitals-batch";

const desk = { pathname: "/inventory", width: 1440 };

async function bodyOf(blob: Blob): Promise<unknown> {
  return JSON.parse(await blob.text());
}

describe("createWebVitalsBatch", () => {
  it("keeps LCP, INP, CLS with the screen and width of the moment, the latest report of a metric wins", async () => {
    const b = createWebVitalsBatch();
    b.add({ id: "l1", name: "LCP", value: 900 }, desk);
    b.add({ id: "l1", name: "LCP", value: 1200 }, desk);
    b.add({ id: "t1", name: "TTFB", value: 80 }, desk);
    b.add({ id: "c1", name: "CLS", value: 0.04 }, { pathname: "/contacts", width: 390 });
    const sendBeacon = vi.fn((_url: string, _body: Blob) => true);
    b.flush({ sendBeacon });
    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(sendBeacon.mock.calls[0]![0]).toBe(WEB_VITALS_URL);
    expect(await bodyOf(sendBeacon.mock.calls[0]![1])).toEqual({
      samples: [
        { metric: "LCP", value: 1200, screen: "inventory", formFactor: "desktop" },
        { metric: "CLS", value: 0.04, screen: "contacts", formFactor: "phone" },
      ],
    });
  });

  it("sends once per page load: a second hide sends nothing and later numbers are dropped", () => {
    const b = createWebVitalsBatch();
    b.add({ id: "l1", name: "LCP", value: 900 }, desk);
    const sendBeacon = vi.fn(() => true);
    b.flush({ sendBeacon });
    b.add({ id: "i1", name: "INP", value: 120 }, desk);
    b.flush({ sendBeacon });
    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(b.sent).toBe(true);
  });

  it("sends nothing when no number was measured", () => {
    const b = createWebVitalsBatch();
    const sendBeacon = vi.fn(() => true);
    b.flush({ sendBeacon });
    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it("one sample per metric: a metric reported again under a new id (hook registered twice) replaces, never adds", async () => {
    const b = createWebVitalsBatch();
    for (let i = 0; i < 12; i++) b.add({ id: `c${i}`, name: "CLS", value: i / 100 }, desk);
    b.add({ id: "l1", name: "LCP", value: 700 }, desk);
    b.add({ id: "l2", name: "LCP", value: 700 }, desk);
    const sendBeacon = vi.fn((_url: string, _body: Blob) => true);
    b.flush({ sendBeacon });
    const body = (await bodyOf(sendBeacon.mock.calls[0]![1])) as {
      samples: { metric: string; value: number }[];
    };
    expect(body.samples.map((x) => [x.metric, x.value])).toEqual([
      ["CLS", 0.11],
      ["LCP", 700],
    ]);
  });
});

describe("sendOnce", () => {
  it("sendBeacon refused: exactly one keepalive fetch, no more", () => {
    const fetch = vi.fn(() => Promise.resolve({ status: 500 }));
    sendOnce({ sendBeacon: () => false, fetch }, "{}");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]).toEqual([
      WEB_VITALS_URL,
      expect.objectContaining({ keepalive: true, method: "POST" }),
    ]);
  });

  it("no sendBeacon: one keepalive fetch", () => {
    const fetch = vi.fn(() => Promise.resolve({}));
    sendOnce({ fetch }, "{}");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("a send that throws or rejects never throws back", async () => {
    expect(() =>
      sendOnce(
        {
          sendBeacon: () => {
            throw new Error("hỏng");
          },
        },
        "{}",
      ),
    ).not.toThrow();
    const rejected = vi.fn(() => Promise.reject(new Error("mạng đứt")));
    expect(() => sendOnce({ sendBeacon: () => false, fetch: rejected }, "{}")).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    expect(rejected).toHaveBeenCalledTimes(1);
  });
});
