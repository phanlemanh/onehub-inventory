// What one speed sample is, as the browser and the server share it (row 20a, decision 0086): the three metrics, the
// closed lists of screens and device widths, the limits of a value and of a batch. The database checks the same lists
// and limits again on its own (db/migrations/051_so_do_toc_do.sql).
import type {
  WebVitalSampleFormFactor,
  WebVitalSampleMetric,
  WebVitalSampleScreen,
} from "@/generated/ontology";

export const WEB_VITAL_METRICS = [
  "LCP",
  "INP",
  "CLS",
] as const satisfies readonly WebVitalSampleMetric[];
export const WEB_VITAL_SCREENS = [
  "today",
  "inventory",
  "contacts",
  "sent",
  "settings",
  "nhap-tep",
  "khac",
] as const satisfies readonly WebVitalSampleScreen[];
export const FORM_FACTORS = [
  "phone",
  "tablet",
  "desktop",
] as const satisfies readonly WebVitalSampleFormFactor[];

/** Highest value of each metric: LCP and INP in milliseconds, CLS without unit. */
export const WEB_VITAL_MAX: Record<WebVitalSampleMetric, number> = {
  LCP: 60_000,
  INP: 60_000,
  CLS: 10,
};

/** The most samples one batch may carry: one page load sends at most one batch of the three metrics. */
export const WEB_VITAL_BATCH_MAX = 10;

/** Width breakpoints of the device classes, in CSS pixels: phone < 768 ≤ tablet < 1024 ≤ desktop. */
export const PHONE_BELOW = 768;
export const TABLET_BELOW = 1024;

/** One sample as the browser sends it; the server adds the company and the time. */
export interface WebVitalSampleInput {
  metric: WebVitalSampleMetric;
  value: number;
  screen: WebVitalSampleScreen;
  formFactor: WebVitalSampleFormFactor;
}

/** True for one of the three metrics this product keeps (TTFB, FCP and others are dropped). */
export function isKeptMetric(name: string): name is WebVitalSampleMetric {
  return (WEB_VITAL_METRICS as readonly string[]).includes(name);
}

const SCREEN_OF_SEGMENT: Record<string, WebVitalSampleScreen> = {
  inventory: "inventory",
  contacts: "contacts",
  sent: "sent",
  settings: "settings",
  "nhap-tep": "nhap-tep",
};

/** The screen code of a path: its first segment, never the path itself. «/» is Today; anything else is «khac». */
export function screenOf(pathname: string): WebVitalSampleScreen {
  const first = (pathname.split(/[?#]/)[0] ?? "").split("/").filter(Boolean)[0];
  if (first === undefined) return "today";
  return SCREEN_OF_SEGMENT[first] ?? "khac";
}

/** The device class of a viewport width in CSS pixels. */
export function formFactorOf(width: number): WebVitalSampleFormFactor {
  if (width < PHONE_BELOW) return "phone";
  if (width < TABLET_BELOW) return "tablet";
  return "desktop";
}

/** True when the value is a finite number from 0 to the metric's highest value. */
export function valueInRange(metric: WebVitalSampleMetric, value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= WEB_VITAL_MAX[metric];
}
