"use client";

// Measures LCP, INP and CLS of real people on every page under the root layout and sends one batch per page load
// (row 20a, decision 0086). Draws nothing. The send listener sits on window in the bubble phase, so it runs after the
// web-vitals library's own listeners have reported the last numbers of the page.
import { useCallback, useEffect, useRef } from "react";
import { useReportWebVitals } from "next/web-vitals";

import {
  createWebVitalsBatch,
  type ReportedMetric,
  type SendPort,
  type WebVitalsBatch,
} from "../web-vitals-batch";

function browserPort(): SendPort {
  return {
    sendBeacon:
      typeof navigator.sendBeacon === "function"
        ? (url, body) => navigator.sendBeacon(url, body)
        : undefined,
    fetch: typeof fetch === "function" ? (url, init) => fetch(url, init) : undefined,
  };
}

export function WebVitalsReporter(): null {
  const batch = useRef<WebVitalsBatch | null>(null);
  batch.current ??= createWebVitalsBatch();

  const report = useCallback((metric: ReportedMetric) => {
    try {
      batch.current?.add(metric, { pathname: window.location.pathname, width: window.innerWidth });
    } catch {
      // A number that cannot be kept is dropped; the page does not change.
    }
  }, []);
  useReportWebVitals(report);

  useEffect(() => {
    const flush = () => batch.current?.flush(browserPort());
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  return null;
}
