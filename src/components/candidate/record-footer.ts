// The height of the record's footer while a record with one is open (row 3g): one CSS variable on the document, written
// by the record panel (record-panel.tsx measures its footer) and read by the app's notices (templates/notice-regions.tsx), so a
// notice sits above the record's main button, never on it. Measured, never a number written twice. Not a client module,
// so the server layout reads the same string.

export const RECORD_FOOTER_VAR = "--record-footer-h";
/** The phone's bottom bar, 0 where it is not shown, and how high the notices that leave by themselves reach. */
export const BOTTOM_BAR_VAR = "--bottom-bar-h";
export const PLAIN_NOTICE_VAR = "--plain-notice-h";

/** The notices' distance from the bottom of the window: the toaster's own gap above whatever footer is open. */
export const noticeBottom = (gap: string): string =>
  `calc(var(${RECORD_FOOTER_VAR}, 0px) + ${gap})`;

/** The same for the notices that stay: above whichever of the three reaches highest (row hop-hoi-mot-cach-tra-loi). */
export const standingBottom = (gap: string): string =>
  `calc(max(${[BOTTOM_BAR_VAR, RECORD_FOOTER_VAR, PLAIN_NOTICE_VAR].map((v) => `var(${v}, 0px)`).join(", ")}) + ${gap})`;
