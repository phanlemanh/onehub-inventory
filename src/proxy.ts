// What runs before a page, on two paths and no other (decisions 0043 and 0108).
// /proto: prototype pages are dev-only. In a real build the page's own notFound() comes too late: the (app) group has a
// loading.tsx, so the response has already started with status 200 (a soft 404). A real 404 is answered here instead.
// /inventory: the words the grid reads itself are held back from Next and handed to the page (inventory-address.ts), so
// a filter picked in place never leaves Next with another page than the one on show.
import { NextResponse, type NextRequest } from "next/server";

import { HELD_HEADER, holdBack } from "@/modules/listings";

export function proxy(request: NextRequest): NextResponse | undefined {
  if (request.nextUrl.pathname === "/inventory") return inventory(request);
  if (process.env.NODE_ENV !== "production") return undefined;
  return new NextResponse(null, { status: 404 });
}

function inventory(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers);
  // The page believes this header, so nobody outside writes it: gone first, whatever the address is.
  headers.delete(HELD_HEADER);
  const parts = holdBack(request.nextUrl.searchParams);
  if (parts === null) return NextResponse.next({ request: { headers } });
  headers.set(HELD_HEADER, parts.held);
  const to = request.nextUrl.clone();
  to.search = parts.told.toString();
  return NextResponse.rewrite(to, { request: { headers } });
}

export const config = {
  matcher: ["/proto", "/proto/:path*", "/inventory"],
};
