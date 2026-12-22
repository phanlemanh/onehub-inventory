// Row ZL-1 (AC-5): the notice of the brokerage's channel is for who can open its settings page — company admins only. The
// App Shell's layout asks this same question before it mounts the notice.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { entryRefused, NAV } from "@/app/(app)/nav";
import { ZALO_HREF } from "@/app/(app)/settings/routes";
import { ROLES } from "@/modules/identity";

describe("who is told", () => {
  it.each([...ROLES])("%s", (role) => {
    expect(entryRefused(NAV, ZALO_HREF, [role])).toBe(role !== "CompanyAdmin");
  });

  it("nobody without a role", () => {
    expect(entryRefused(NAV, ZALO_HREF, [])).toBe(true);
  });

  it("the layout mounts the notice only behind that question", () => {
    const layout = readFileSync("src/app/(app)/layout.tsx", "utf8").replace(/\s+/g, " ");
    expect(layout).toContain(
      "session?.company && !entryRefused(NAV, ZALO_HREF, roles) ? ( <ChannelNotice",
    );
    expect(layout.split("<ChannelNotice")).toHaveLength(2);
  });
});
