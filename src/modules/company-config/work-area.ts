// What a company's past imports were about, as the browser may hold it (row NT-D): types only, apart from work-areas.ts,
// which reads and writes them on the server.
import type {
  CompanyWorkAreaPriceUnit,
  CompanyWorkAreaPropertySubType,
} from "@/generated/ontology";

import type { ProjectChoice, ProjectOption } from "./project-names";

/** What finished imports of this company were about: one project, and one phân khu of it when they said one. */
export interface WorkArea {
  project: Exclude<ProjectChoice, { newSubdivisionName: string }>;
  subdivisionName: string;
  complexName?: string;
  propertySubType?: CompanyWorkAreaPropertySubType;
  priceUnit?: CompanyWorkAreaPriceUnit;
  /** ISO time of the last import that used it. */
  lastUsedAt: string;
}

/** The longest phân khu name a waiting unit or a work area keeps (migration 066). */
const COMPLEX_LIMIT = 200;
/** The phân khu a text names as the company keeps it; null for none. One rule for the guess, the door and the write. */
export const complexNameOf = (text: string | undefined): string | null =>
  text?.trim().slice(0, COMPLEX_LIMIT).trim() || null;

/** Every name the guess of a file's context may recognise. */
export interface ContextNames {
  projects: readonly ProjectOption[];
  /** The phân khu of the catalog's projects. */
  complexes: readonly { subdivisionKey: string; name: string }[];
  areas: readonly WorkArea[];
}
