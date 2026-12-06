// The phone rule of contacts (row 13 `so-chu-nha`, Contact rule one-number-one-contact): one way to read what a person
// typed, used by the record's input and by the server alike. A number is kept as ten digits starting with 0, so the same
// number typed with spaces, dots, dashes or +84 is the same number, and inside one company it is one contact.
// Safe in the browser: no number is ever logged here.

/** Ten digits starting with 0: how a number is kept. */
const KEPT = /^0\d{9}$/;

/** The country code the input accepts in front of a number, written +84 or 84. */
const COUNTRY = /^(?:\+?84)(?=\d{9}$)/;

export type PhoneRead = { ok: true; digits: string } | { ok: false };

/** Reads a typed number: spaces, dots, dashes and brackets dropped, +84 or 84 turned into 0; anything else is not a number. */
export function readPhone(typed: string): PhoneRead {
  const bare = typed.trim().replace(/[\s.\-()]/g, "");
  if (!/^\+?\d+$/.test(bare)) return { ok: false };
  const digits = COUNTRY.test(bare) ? `0${bare.replace(COUNTRY, "")}` : bare;
  return KEPT.test(digits) ? { ok: true, digits } : { ok: false };
}

/** A kept number as people read it: «0900 000 012». */
export function showPhone(digits: string): string {
  return KEPT.test(digits)
    ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
    : digits;
}

/** The last three digits, the only part of a number a list may carry. */
export function phoneTail(digits: string): string {
  return digits.slice(-3);
}

/** A number hidden but its last three digits, in the shape of a shown one: «•••• ••• 012». */
export function maskedPhone(tail: string): string {
  return `•••• ••• ${tail}`;
}

/** The call link of a kept number. */
export function callHref(digits: string): string {
  return `tel:${digits}`;
}
