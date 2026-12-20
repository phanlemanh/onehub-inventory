// One page load's speed samples and their one send (row 20a, decision 0086). Samples gather in memory, each with the
// screen and device width of the moment it was measured; the first time the page is hidden the batch is sent once, by
// sendBeacon or, when that is missing or refuses, by one keepalive fetch. No answer is awaited, nothing is retried and
// nothing reaches the screen or the console: a failed send loses that batch and changes nothing else.
import { formFactorOf, isKeptMetric, screenOf, type WebVitalSampleInput } from "./web-vital";

export const WEB_VITALS_URL = "/api/v1/web-vitals";

/** The part of a web-vitals report this product reads. */
export interface ReportedMetric {
  id: string;
  name: string;
  value: number;
}

/** Where the page stands when a number is measured. */
export interface PagePlace {
  pathname: string;
  width: number;
}

/** The browser calls a send needs; tests pass their own. */
export interface SendPort {
  sendBeacon?: (url: string, body: Blob) => boolean;
  fetch?: (url: string, init: RequestInit) => Promise<unknown>;
}

/** Sends one body once: sendBeacon first, one keepalive fetch when it is missing or returns false. Never throws. */
export function sendOnce(port: SendPort, body: string): void {
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (port.sendBeacon?.(WEB_VITALS_URL, blob)) return;
    void port
      .fetch?.(WEB_VITALS_URL, {
        method: "POST",
        body,
        keepalive: true,
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
      })
      ?.catch(() => undefined);
  } catch {
    // A failed send loses this batch; the page does not change.
  }
}

export interface WebVitalsBatch {
  /** Keeps LCP, INP and CLS with the screen and width of now; a later report of the same metric replaces the earlier. */
  add(metric: ReportedMetric, place: PagePlace): void;
  /** Sends the batch the first time it is called with samples in it; every later call does nothing. */
  flush(port: SendPort): void;
  /** True once the batch has been sent. */
  readonly sent: boolean;
}

export function createWebVitalsBatch(): WebVitalsBatch {
  const samples = new Map<string, WebVitalSampleInput>();
  let sent = false;
  return {
    add(metric, place) {
      if (sent || !isKeptMetric(metric.name)) return;
      // One sample per metric: the latest report wins, whatever its id. The library reports a metric again under a new
      // id when its hook is registered twice (React's development double effect) or after a soft navigation.
      samples.set(metric.name, {
        metric: metric.name,
        value: metric.value,
        screen: screenOf(place.pathname),
        formFactor: formFactorOf(place.width),
      });
    },
    flush(port) {
      if (sent || samples.size === 0) return;
      sent = true;
      sendOnce(port, JSON.stringify({ samples: [...samples.values()] }));
    },
    get sent() {
      return sent;
    },
  };
}
