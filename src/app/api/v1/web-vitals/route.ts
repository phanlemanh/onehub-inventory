import { webVitalsHandlers } from "@/modules/metrics/server";

/** Record one batch of speed samples (LCP, INP, CLS) a signed-in page measured, for the company of the session. */
export function POST(req: Request): Promise<Response> {
  return webVitalsHandlers().record(req);
}
