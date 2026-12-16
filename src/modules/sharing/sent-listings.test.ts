// Row 18b (sua-go-xoa-du-lieu, AC-7, Hỏi-5): which listings were sent in a link, without a database. The read is the
// database's rule (row level security on share_link_listing, migration 029): tests/db/sua-go-xoa-du-lieu.db.test.ts,
// «căn đã gửi», holds the sent and not-sent branches and that another company's ids are never answered.
import { describe, expect, it } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { readSentListingIds } from "./sent-listings";

const X1 = "11111111-1111-4111-8111-111111111111";
const X2 = "22222222-2222-4222-8222-222222222222";

function fake(rows: { listing_id: string }[]) {
  const calls: { text: string; params: unknown[] }[] = [];
  const client = {
    query: async (text: string, params: unknown[] = []) => {
      calls.push({ text: text.replace(/\s+/g, " ").trim(), params });
      return { rows, rowCount: rows.length };
    },
  } as unknown as DbClient;
  return { client, calls };
}

describe("căn đã gửi", () => {
  it("asks once for the ids given, in the session's company, and answers the ids the database returns", async () => {
    const { client, calls } = fake([{ listing_id: X2 }]);
    expect(await readSentListingIds(client, [X1, X2])).toEqual([X2]);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.params).toEqual([[X1, X2]]);
    expect(calls[0]!.text).toMatch(/from share_link_listing/);
    expect(calls[0]!.text).toMatch(/company_id = app\.current_company_id\(\)/);
  });

  it("no ids: no query, nothing sent", async () => {
    const { client, calls } = fake([{ listing_id: X1 }]);
    expect(await readSentListingIds(client, [])).toEqual([]);
    expect(calls).toEqual([]);
  });
});
