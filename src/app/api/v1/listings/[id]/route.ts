import { myCompanyLayer } from "@/modules/company-config/server";
import { listingsHandlers, photoHandlers, removeListingHandler } from "@/modules/listings/server";

import { customCheckOf } from "./custom-check";

/** Change one listing of the company by one change: price, status, fee inclusion (row 10), details or a custom value (row 3g). */
export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  // Listings does not depend on company-config: the route joins them (row 3g). An unreadable layer throws inside the
  // handler's guard, which answers 500.
  // Read once per request, only when a custom value is changed: the value rule and the kinds (row 3c) share it.
  let layer: ReturnType<typeof myCompanyLayer> | undefined;
  const fields = async () => (await (layer ??= myCompanyLayer()))?.fields ?? null;
  return listingsHandlers().change(req, id, {
    customCheck: async () => customCheckOf(await fields()),
    customKinds: async () =>
      Object.fromEntries(((await fields()) ?? []).map((f) => [f.code, f.kind])),
  });
}

/** Remove a listing created by mistake (row 18b): the row stays, the read rule hides it; sold, leased or sent units stay. */
export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await ctx.params;
  const answer = await removeListingHandler()(req, id);
  // Photos of an erased person that stayed because this unit used them go with it (row ZL-7), and so do their bytes.
  if (answer.ok) await photoHandlers().purgeDue(req);
  return answer;
}
