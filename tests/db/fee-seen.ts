// A save of the fee schedule says which version it was made from (phi-va-truong-rieng-khong-de-len-nhau, AC-2). The older
// suites save from what is in force: this gives their requests that version, read through the same door by the same
// person right before the save, and changes nothing else. A request that already says what it saw is left alone.
import type { FeeScheduleHandlers } from "@/modules/company-config/fee-schedule-http";
import { feeVersionSeen, type FeeScheduleView } from "@/modules/company-config/fee-types";

export function savingFromNow(h: FeeScheduleHandlers): FeeScheduleHandlers {
  return {
    read: h.read,
    save: async (req) => {
      const body = (await req.clone().json()) as Record<string, unknown>;
      if ("seenVersion" in body) return h.save(req);
      const now = await h.read(new Request(req.url, { headers: req.headers }));
      const seenVersion = now.ok ? feeVersionSeen((await now.json()) as FeeScheduleView) : null;
      return h.save(
        new Request(req.url, {
          method: req.method,
          headers: req.headers,
          body: JSON.stringify({ ...body, seenVersion }),
        }),
      );
    },
  };
}
