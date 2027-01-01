// The sample of «Đã gửi» (src/modules/messaging/sent-sample.ts) loaded into one test company of the database, as gone from `sender`: a
// channel, one conversation for each buyer given, and every message with its units, its outcome and its reply. For the tests
// that only need the screen to have rows; how a message is really sent is measured in tests/db/gui-can-zalo-*.
import { randomUUID } from "node:crypto";

import { buildSampleSent } from "@/modules/messaging/sent-sample";

interface Owner {
  query(text: string, values?: unknown[]): Promise<{ rows: { id: string }[] }>;
}
const ACCOUNT = "tai-khoan-mau";
const MARK = "0".repeat(64);

/** `buyers`: contacts of this company that buy, taken in turn. The company must have no channel yet. */
export async function seedSampleSent(
  db: Owner,
  companyId: string,
  sender: { id: string; name: string },
  of: { buyers: readonly string[]; listingIds: readonly string[] },
): Promise<void> {
  const one = async (text: string, values: unknown[]) => (await db.query(text, values)).rows[0]!.id;
  // Not connected: every other screen of the company stays as it was.
  const channel = await one(
    "insert into messaging_channels (company_id) values ($1) returning id",
    [companyId],
  );
  const talks: string[] = [];
  for (const [i, buyer] of of.buyers.entries())
    talks.push(
      await one(
        `insert into conversations (company_id, channel_id, account, zalo_user, contact_id) values ($1, $2, $3, $4, $5) returning id`,
        [companyId, channel, ACCOUNT, `khach-mau-${i + 1}`, buyer],
      ),
    );
  const units = of.listingIds.map((listingId, i) => ({
    ...{ listingId, code: `MAU-${i + 1}`, copyText: `[Căn mẫu ${i + 1}]` },
  }));
  // Oldest first, as they were written.
  for (const [i, sent] of [...buildSampleSent(units).entries()].toReversed()) {
    const talk = talks[i % talks.length]!;
    const entry = await one(
      `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, why, wrote_at,
                                         request_id)
       values ($1, $2, 'out', $3, $4, $5, $6, $7, $8, $9) returning id`,
      [
        ...[companyId, talk, sent.text, sender.id, sender.name],
        ...[sent.outcome, sent.why ?? null, sent.sentAt, randomUUID()],
      ],
    );
    await db.query(
      `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark, for_buyer, moved)
       select $1, $2, x.position, x."listingId", '[Căn mẫu]', $3, true, x.moved
         from jsonb_to_recordset($4::jsonb) x (position smallint, "listingId" uuid, moved text)`,
      [companyId, entry, MARK, JSON.stringify(sent.cards)],
    );
    if (sent.repliedAt)
      await db.query(
        `insert into conversation_entries (company_id, conversation_id, kind, text, message_ref, wrote_at)
         values ($1, $2, 'in', '[trả lời]', $3, $4)`,
        [companyId, talk, `tra-loi-mau-${i + 1}`, sent.repliedAt],
      );
  }
}
