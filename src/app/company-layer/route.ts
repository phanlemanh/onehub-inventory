import { movedTo } from "../(app)/settings/moved";
import { oldLayerTarget } from "../(app)/settings/routes";

/**
 * The company layer screen moved into the settings entry (row IA-1), one address per part: a link sent before, with or
 * without `?part=`, opens the same part at its new address, without the query. A route handler, not a page: the first
 * answer is the 308 itself, and the old address is no screen of the register.
 */
export function GET(request: Request): Response {
  const query: Record<string, string[]> = {};
  for (const [key, value] of new URL(request.url).searchParams) (query[key] ??= []).push(value);
  return movedTo(oldLayerTarget(query));
}
