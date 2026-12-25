import { formatMoney } from "@/lib/format";
import { label, type TransactionKind } from "@/modules/company-config";
import type { TodayItem, TodayReminder } from "@/modules/listings";

// Row ZL-5 (nhan-chu-nha-tu-hom-nay): the question already written when a list agent asks to write from a row of Today.
// The person reads it, changes it and sends it; nothing here sends. It goes to someone outside the brokerage, so it is
// built from the four things of AskFacts and nothing else: no name of a person, no note, no other price, no day count.

/** What the row asks for: its price again, how the deal goes, or whether a paused unit comes back. */
export type AskTask = "price" | "pending" | "hold";

export interface AskFacts {
  company: string;
  unitCode: string;
  transaction: TransactionKind;
  listPrice: number | null;
  task: AskTask;
}

const DEAL: Readonly<Record<TransactionKind, string>> = { sale: "bán", lease: "cho thuê" };

function pricePart(listPrice: number | null, transaction: TransactionKind): string {
  if (listPrice === null) return "";
  return ` giá ${formatMoney(listPrice)}${transaction === "lease" ? "/tháng" : ""}`;
}

/** The question for one task, word for word as the owner chose it (design.md, «Câu điền sẵn»). */
export function askSentence({ company, unitCode, transaction, listPrice, task }: AskFacts): string {
  const opening = `Chào anh chị, em ở sàn ${company}. ${label("Unit")} ${unitCode} mình`;
  const deal = DEAL[transaction];
  switch (task) {
    case "price":
      return `${opening} còn ${deal}${pricePart(listPrice, transaction)} không ạ? Có đổi gì anh chị nhắn em với ạ.`;
    case "pending":
      return `${opening} giao dịch tới đâu rồi ạ?`;
    case "hold":
      return `${opening} đang tạm ngừng ${deal}. Giờ anh chị muốn ${deal} lại chưa ạ?`;
  }
}

function taskOf(row: TodayItem | TodayReminder): AskTask {
  if (!("status" in row)) return "price";
  return row.status === "Pending" ? "pending" : "hold";
}

/**
 * The question for a row of Today: the one place that sees the whole unit and takes from it only what may be said.
 * Empty for a unit with no number: the box then opens empty instead of asking about a unit it cannot name.
 */
export function askSentenceFor(
  row: TodayItem | TodayReminder,
  company: string,
  transaction: TransactionKind,
): string {
  const unitCode = row.listing.unitNumber?.trim();
  if (!unitCode) return "";
  const listPrice = row.listing.listPrice ?? null;
  return askSentence({ company, unitCode, transaction, listPrice, task: taskOf(row) });
}
