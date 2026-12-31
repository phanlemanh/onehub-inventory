// Whose tab is asking (row ZL-2; every write door since record trang-cu-khong-ghi-nham). The session belongs to the browser, so
// in an old tab it can become another person's, or another company's. Every write says for whom its tab was drawn, and the
// door compares; it never grants anything. A call without the mark passes: a page opened before this record sends none.
export const TAB_OWNER = "x-tab-owner";
export const tabOwner = (userId: string, companyId: string) => `${userId} ${companyId}`;
/** The mark of a tab whose frame knew of nobody: signed out, or a session that could not be read just then. It fits nobody. */
export const NOBODYS = "nobody";

/** Whether `req` is a write from a tab drawn for somebody else than the session's person in the session's company. */
export function writesForAnother(
  req: Request,
  { userId, companyId }: { userId: string; companyId: string },
): boolean {
  if (req.method === "GET" || req.method === "HEAD") return false;
  const drawnFor = req.headers.get(TAB_OWNER);
  return drawnFor !== null && drawnFor !== tabOwner(userId, companyId);
}
