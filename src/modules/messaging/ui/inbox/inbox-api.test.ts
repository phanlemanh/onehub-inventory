import { afterEach, expect, it, vi } from "vitest";

import { ask } from "./inbox-api";

afterEach(() => vi.unstubAllGlobals());
const answered = (body: string, status: number) => {
  vi.stubGlobal("fetch", async () => new Response(body, { status }));
  return ask("owner", "/x", "POST", {});
};

// Row ZL-6: a page of the gateway is no word of our server, so what was asked may have been done.
it("an answer that is not our server's says that nobody heard what became of it", async () => {
  expect(await answered("<html>504</html>", 504)).toEqual({
    ok: false,
    why: "error",
    unheard: true,
  });
  expect(await answered('{"recor', 200)).toEqual({ ok: false, why: "error", unheard: true });
});

it("our own server's failure and refusal carry no such doubt", async () => {
  expect(await answered('{"error":"x"}', 500)).toEqual({ ok: false, why: "error" });
  expect(await answered("", 403)).toEqual({ ok: false, why: "forbidden" });
});
