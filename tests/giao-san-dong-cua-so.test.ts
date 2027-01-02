// A scene of tests/e2e-db/giao-san.ts leaves no browser window behind (row bai-kiem-chia-deu-va-dong-cua-so, AC-4). The
// browser lives on through every file of a run, so windows left open add up: 12 GB on a machine of 16. The inbox and the
// browser are stand-ins here; the memory itself is measured on a real run.
import { beforeEach, describe, expect, it, vi } from "vitest";

const stop = vi.fn(async () => {});
vi.mock("../playwright.db.config", () => ({ DB_URL: "" }));
vi.mock("../tools/e2e_templates/fixture", () => ({ test: Object.assign(vi.fn(), {}) }));
vi.mock("./e2e-db/zalo-san", () => ({ until: vi.fn() }));
vi.mock("./e2e-db/hop-thu-san", () => ({
  makeInbox: async () => ({
    people: {},
    person: async () => ({ id: "f", email: "f@example.test", name: "[Tên]" }),
    stop,
  }),
  another: vi.fn(),
  door: vi.fn(),
  enter: vi.fn(),
  inboxReady: vi.fn(),
}));

import { play, type Scene } from "./e2e-db/giao-san";

interface Window {
  name: string;
  close: () => Promise<void>;
}
/** A browser that knows which windows are open. */
function browserWith(...names: string[]) {
  const open: Window[] = [];
  const add = (name: string) => {
    const one: Window = {
      name,
      close: async () => void open.splice(open.indexOf(one), 1),
    };
    open.push(one);
  };
  const addStuck = (name: string) =>
    void open.push({ name, close: () => Promise.reject(new Error(`${name} does not close`)) });
  names.forEach(add);
  return {
    add,
    addStuck,
    names: () => open.map((w) => w.name),
    browser: { contexts: () => [...open] },
  };
}
const playIn = (b: ReturnType<typeof browserWith>, run: () => Promise<void>) =>
  play({ ms: 1, run } as Scene, {} as never, "", {} as never, b.browser as never);

describe("a scene and the windows it opened", () => {
  beforeEach(() => stop.mockClear());

  it("a green scene closes every one of them, and no window that was there before", async () => {
    const b = browserWith("the test's own page");
    const { failed } = await playIn(b, async () => {
      b.add("team lead");
      b.add("list agent");
    });
    expect(failed).toBeNull();
    expect(b.names()).toEqual(["the test's own page"]);
  });

  it("a window that does not close is the scene's fault; the others close, and the brokerage can be cleared", async () => {
    const b = browserWith("the test's own page");
    const { failed, end } = await playIn(b, async () => {
      b.addStuck("team lead");
      b.add("list agent");
    });
    expect(failed).toEqual(new Error("team lead does not close"));
    expect(b.names()).toEqual(["the test's own page", "team lead"]);
    await end();
    expect(stop).toHaveBeenCalledOnce();
  });

  it("a red scene leaves them open for the pictures of the failure, and says why it is red", async () => {
    const b = browserWith("the test's own page");
    const { failed } = await playIn(b, async () => {
      b.add("team lead");
      throw new Error("the scene's own fault");
    });
    expect(failed).toEqual(new Error("the scene's own fault"));
    expect(b.names()).toEqual(["the test's own page", "team lead"]);
  });
});
