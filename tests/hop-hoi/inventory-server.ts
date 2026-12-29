// Row hop-hoi-mot-cach-tra-loi: what the Inventory page's server holds while a case runs. A file of its own: the stand-ins
// of the server modules read it while the page itself is still being loaded.
import type { SavedView } from "@/modules/listings/saved-view";

export const asAtFirst = () => ({
  /** The person's saved views, and the one the address opens. */
  views: [] as SavedView[],
  open: null as SavedView | null,
  /** Null: nobody keeps the unit. */
  keeper: { userId: "k0", name: "[Tên] Đang giữ" } as { userId: string; name: string } | null,
  /** The listing the boxes of the record are about is still the company's. */
  listing: true,
  /** `router.refresh()`: reads the page again. */
  refresh: () => {},
});
export const inventory = asAtFirst();
