// The one place of the product that names where the chat service keeps the pictures people send (row ZL-7, decision 0106; the
// owner's word of 2026-12-25). It only reads: no session, no key and no name of the brokerage goes with the call, and a
// redirect is not followed. tests/zalo-khong-gui.test.ts holds this file and the reader to that.
import { readPicture, type PictureRead } from "@/lib/pictures/read";

const RULES = {
  hosts: ["zadn.vn", "zdn.vn"],
  maxBytes: 20 * 1024 ** 2,
  silenceMs: 10_000,
};

export const readOwnerPicture = (address: string, send?: typeof fetch): Promise<PictureRead> =>
  readPicture(address, RULES, send);
