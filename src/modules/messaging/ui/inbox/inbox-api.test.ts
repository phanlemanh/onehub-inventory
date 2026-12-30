import { afterEach, expect, it, vi } from "vitest";

import { ask } from "./inbox-api";

afterEach(() => vi.unstubAllGlobals());
const answered = (body: string, status: number) => {
  vi.stubGlobal("fetch", async () => new Response(body, { status }));
  return ask("owner", "/x", "POST", {});
};

// Row ZL-6: a page of the gateway is no word of our server. What was asked may have been done, so no rule is said to refuse it.
it("an answer that is not our server's is an error that names no rule", async () => {
  expect(await answered("<html>504</html>", 504)).toEqual({ ok: false, why: "error" });
  expect(await answered('{"recor', 200)).toEqual({ ok: false, why: "error" });
});

it("a failure without a name names no rule either, and a refusal with an empty body is still one", async () => {
  expect(await answered('{"error":"x"}', 500)).toEqual({ ok: false, why: "error" });
  expect(await answered("", 403)).toEqual({ ok: false, why: "forbidden" });
});
