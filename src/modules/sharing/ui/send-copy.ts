// The sentences of picking units on Inventory to send them (roadmap row 16, lối C2, design doc §4c): the selection strip
// and its limit, in one file for the reviewer (design/language.md). Row 16a moved the panel's words to copy-text.ts and
// took the link, the recipient and the toast after a send out of the product (decision 0078). Concept names come from
// label() at the page and arrive here as words: `u` is the unit word in lower case.

export const SEND_COPY = {
  /** The button of Sent that leads to Inventory, where sending starts. */
  title: (u: string) => `Gửi ${u}`,
  stripPicked: (n: number, u: string) => `${n} ${u} đã chọn`,
  stripNotSendable: (k: number, u: string) => `${k} ${u} không gửi được`,
  sendToCustomer: (m: number) => `Gửi cho khách (${m})`,
  clear: "Bỏ chọn",
  limit: (max: number, over: number, u: string) =>
    `Một lần gửi tối đa ${max} ${u} — bỏ bớt ${over} ${u}.`,
  pickLabel: (code: string, u: string) => `Chọn ${u} ${code}`,
  pickAllLabel: (u: string) => `Chọn tất cả ${u} đang hiện`,
} as const;
