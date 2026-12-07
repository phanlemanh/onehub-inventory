/**
 * A permanent move to a place of the settings entry (row IA-1): 308 with a relative Location, so the browser keeps the
 * host it came on, whatever proxy stands in front.
 */
export function movedTo(path: string): Response {
  return new Response(null, { status: 308, headers: { Location: path } });
}
