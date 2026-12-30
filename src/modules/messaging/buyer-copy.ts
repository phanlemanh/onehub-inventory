// The sentences that are this row's own (ZL-8a), word for word as the owner approved them in the state table of the design.
import { LABELS } from "@/generated/labels";
import { formatDate } from "@/lib/format";

const LEAD = LABELS.TeamLead.pref;
const CONTACTS = LABELS.Contact.pref;
const BUYER = LABELS.Buyer.alt[0];
const ZALO = LABELS.LeadSourceSocialZalo.pref;
const TODAY = LABELS.Today.pref;
const ASK_LEAD = `Nhờ ${LEAD}.`;
const OWN_CONTACT = `Khách có số mới thì ghi số ấy thành liên hệ riêng, tìm trên ${ZALO}, rồi`;
const A_BUYERS_NUMBER = `Số này là của một ${BUYER.toLowerCase()} trong sàn.`;

export const BUYER_COPY = {
  empty: `Chưa có khách nào của bạn nhắn tới. Mở ${CONTACTS} để mời khách kết bạn.`,
  "lead-sees-first": `Khách chưa tìm trên ${ZALO} mà nhắn tới thì ${LEAD} có thể thấy trước.`,
  "invited-next": "Khách đồng ý thì nhắn được.",
  "not-from-inbox": `Không nhắn được cho liên hệ này từ ${LABELS.Inbox.pref}. ${ASK_LEAD}`,
  "no-longer-read": "Bạn không còn xem được cuộc trò chuyện này.",
  "side-waits": `Có tin mới, ${LEAD} đang xem.`,
  "assignment-paused": `Người này là ${BUYER.toLowerCase()}. ${LEAD} lo tiếp cuộc trò chuyện này.`,
  "buyer-not-assigned": `${BUYER} thì đổi người phụ trách ở ${CONTACTS}.`,
  "not-my-owner": `Không phải chủ nhà của bạn thì nhờ ${LEAD}.`,
  "number-changed": `Số của khách đã đổi. Tìm lại trên ${ZALO} trước khi nhắn.`,
  "number-after-merge": `${OWN_CONTACT} nhờ ${LEAD} gộp.`,
  "number-after-merge-lead": `${OWN_CONTACT} mới gộp.`,
  locked: `Cuộc này đang khoá gửi. ${ASK_LEAD}`,
  "second-person": `Số này ra một ${ZALO} khác đang nhắn với sàn. ${ASK_LEAD}`,
  "earlier-channel": `Cuộc này thuộc số ${ZALO} trước của sàn. Gọi khách, hoặc tìm lại trên ${ZALO}.`,
  "number-of-a-buyer": A_BUYERS_NUMBER,
  "number-of-a-buyer-assigned": `${A_BUYERS_NUMBER} Nhờ ${LEAD} tìm.`,
  "no-lookups-left": `${TODAY} đã hết lượt tìm khách trên ${ZALO}.`,
  "no-invitations-left": `${TODAY} đã hết lượt mời khách kết bạn.`,
} as const satisfies Record<string, string>;

export type BuyerState = keyof typeof BUYER_COPY;

const TAIL = 3;
/** «24/12» of «24/12/2026», the day in Vietnam. */
const dayAndMonth = (at: string) => formatDate(at).slice(0, 5);

/**
 * The reminder above the box after two contacts were made one. `tail` is missing for whoever may not open the numbers of
 * this contact. A whole number handed over by mistake is cut here, so it never reaches the screen.
 */
export function mergeNotice({ at, by, tail }: { at: string; by: string; tail?: string }): string {
  const found = tail ? ` Tìm ra người này bằng số đuôi ${tail.slice(-TAIL)}.` : "";
  return `Gộp từ hai liên hệ ngày ${dayAndMonth(at)}, ${by} gộp.${found} Chưa chắc là khách của bạn thì gọi trước.`;
}
