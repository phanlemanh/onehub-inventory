import "server-only";

// Server API of the metrics module (row 20a, decision 0086): the write door of speed samples, through the identity
// module's shared action door and its query door, withCompany; nothing here reads a session or a table by itself.
import { actionDoor, withCompany } from "@/modules/identity/server";

import { createWebVitalsHandlers, type WebVitalsHandlers } from "./web-vitals-http";

export {
  createWebVitalsHandlers,
  insertSamples,
  WebVitalsBody,
  type WebVitalsDeps,
  type WebVitalsErrorCode,
  type WebVitalsHandlers,
} from "./web-vitals-http";

let handlers: WebVitalsHandlers | undefined;

/** The handler behind POST /api/v1/web-vitals. */
export function webVitalsHandlers(): WebVitalsHandlers {
  handlers ??= createWebVitalsHandlers({ door: actionDoor, withCompany });
  return handlers;
}
