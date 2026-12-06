// The unit code's link check of row VP11-2 (AC-2), shared by the sample grid's spec and the signed-in one (a place of
// the second column exists only for a signed-in company).

/** What the unit code is, read on the page. */
export type Code = { tag: string; href: string | null; tabIndex: number };

export function checkLink(code: Code, pageUrl: string, id: string): void {
  if (code.tag !== "a" || code.href === null) throw new Error("unit code is not a link");
  const want = new URL(pageUrl);
  const got = new URL(code.href, pageUrl);
  for (const [key, value] of want.searchParams) {
    if (key === "record") continue;
    if (!got.searchParams.getAll(key).includes(value))
      throw new Error(`link drops the page address: ${key}`);
  }
  if (got.pathname !== want.pathname) throw new Error(`link leaves the page: ${got.pathname}`);
  if (got.searchParams.get("record") !== id)
    throw new Error(`link opens another record: ${got.searchParams.get("record")}`);
  if (code.tabIndex !== -1) throw new Error("unit code is a Tab stop");
}
