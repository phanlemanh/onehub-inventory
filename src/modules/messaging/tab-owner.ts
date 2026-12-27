// Whose tab is asking (row ZL-2). The session belongs to the browser, so in an old tab it can become another person's, or
// another company's. Every call of the inbox says for whom its tab was drawn, and the door compares; it never grants anything.
export const TAB_OWNER = "x-tab-owner";
/** Why the door refuses, beside `error: "conflict"`. */
export const ANOTHER_OWNER = "another-owner";
export const tabOwner = (userId: string, companyId: string) => `${userId} ${companyId}`;
