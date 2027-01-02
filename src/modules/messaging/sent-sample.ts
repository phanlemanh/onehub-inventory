// What the sample company sent to buyers (row ZL-8), for the pages without a database: made-up messages with every outcome the list
// tells apart. Nothing is sent. The units and their public text are the sample company's own, given by the page.
import { LABELS } from "@/generated/labels";
import { unitsMessage } from "@/modules/sharing";

import type { SentRecord } from "./sent";

/** Ids of sample records start with "MAU" written in hex (the convention of the listings sample, decision 0020). */
const sampleId = (kind: string, n: number) =>
  `4d415500-${kind}-4000-8000-${n.toString(16).padStart(12, "0")}`;
/** A placeholder: no name of a real person is in the repository. */
const name = (words: string) => `[Tên] ${words}`;
const at = (day: number, hour: number, minute = 0) =>
  `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+07:00`;

type Plan = { buyer: string; sentAt: string; units: number } & (
  | { outcome: "sending" | "unclear" }
  | { outcome: "delivered"; repliedAt?: string }
  /** `moved`: the numbers of the units that kept it from going. */
  | { outcome: "not-sent"; why: "unit-changed"; moved: readonly number[] }
  | { outcome: "not-sent"; why: "refused" | "waited"; moved?: undefined }
);

/** Newest first: one unit and ten, answered and not, one name long enough to be cut in its cell. */
const PLANS: readonly Plan[] = [
  { buyer: "Khách 01", sentAt: at(12, 21, 40), units: 3, outcome: "sending" },
  {
    buyer: "Khách 02",
    sentAt: at(12, 16, 5),
    units: 5,
    outcome: "delivered",
    repliedAt: at(12, 16, 30),
  },
  {
    buyer: "Khách 03 — anh chị cần căn hai phòng ngủ gần trường quốc tế, xem cuối tuần",
    sentAt: at(12, 10, 15),
    units: 8,
    outcome: "delivered",
    repliedAt: at(12, 11, 2),
  },
  {
    buyer: "Khách 04",
    sentAt: at(11, 19),
    units: 2,
    outcome: "not-sent",
    why: "unit-changed",
    moved: [2],
  },
  { buyer: "Khách 05", sentAt: at(11, 14, 20), units: 10, outcome: "delivered" },
  { buyer: "Khách 06", sentAt: at(11, 9), units: 4, outcome: "unclear" },
  { buyer: "Khách 07", sentAt: at(10, 20, 10), units: 6, outcome: "not-sent", why: "refused" },
  {
    buyer: "Khách 08",
    sentAt: at(10, 11, 30),
    units: 1,
    outcome: "delivered",
    repliedAt: at(10, 12),
  },
  { buyer: "Khách 09", sentAt: at(9, 17, 45), units: 9, outcome: "delivered" },
  { buyer: "Khách 10", sentAt: at(9, 8, 15), units: 3, outcome: "not-sent", why: "waited" },
  { buyer: "Khách 11", sentAt: at(8, 15), units: 7, outcome: "delivered" },
  {
    buyer: "Khách 12",
    sentAt: at(7, 10),
    units: 4,
    outcome: "delivered",
    repliedAt: at(7, 10, 30),
  },
  { buyer: "Khách 13", sentAt: at(6, 19, 30), units: 9, outcome: "delivered" },
  {
    buyer: "Khách 14",
    sentAt: at(5, 9),
    units: 2,
    outcome: "delivered",
    repliedAt: at(5, 13),
  },
];

export type SampleSentUnit = { listingId: string; code: string; copyText: string };

/** The units are taken in the order given and from the start again, so every message carries units there are. */
export function buildSampleSent(units: readonly SampleSentUnit[]): SentRecord[] {
  if (units.length === 0) return [];
  let next = 0;
  return PLANS.map((plan, i): SentRecord => {
    const picked = Array.from(
      { length: Math.min(plan.units, units.length) },
      () => units[next++ % units.length]!,
    );
    const words = `${name(plan.buyer.slice(0, 8))} xem giúp ${picked.length} ${LABELS.Unit.pref.toLocaleLowerCase("vi")} dưới đây.`;
    const moved = plan.outcome === "not-sent" ? (plan.moved ?? []) : [];
    return {
      entryId: sampleId("0011", i + 1),
      conversationId: sampleId("0012", i + 1),
      contactId: sampleId("0013", i + 1),
      buyer: name(plan.buyer),
      sentAt: plan.sentAt,
      sender: name(LABELS.BuyerAgent.pref),
      units: picked.length,
      outcome: plan.outcome,
      ...(plan.outcome === "delivered" && plan.repliedAt ? { repliedAt: plan.repliedAt } : {}),
      ...(plan.outcome === "not-sent" ? { why: plan.why } : {}),
      words,
      text: unitsMessage(
        words,
        picked.map((unit) => unit.copyText),
      ),
      cards: picked.map(({ listingId, code }, k) => ({
        ...{ position: k + 1, listingId, code },
        ...(moved.includes(k + 1) ? { moved: "unit-changed" as const } : {}),
      })),
    };
  });
}
