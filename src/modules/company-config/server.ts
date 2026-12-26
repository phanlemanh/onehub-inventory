import "server-only";

import { actionDoor, sessionDoor, withCompany } from "@/modules/identity/server";

import { createCompanyLayerHandlers, type CompanyLayerHandlers } from "./company-layer-http";
import { createFeeScheduleHandlers, type FeeScheduleHandlers } from "./fee-schedule-http";
import { readFeeSchedule, type FeeScheduleView } from "./fee-store";
import { createProjectsHandlers, type ProjectsHandlers } from "./projects-http";
import { readLayer, type CompanyLayer, type RunAs } from "./store";

// Server API of the company-config module (row 7e, decision 0029): the company layer's store. Every function takes the
// caller's RunAs — a transaction opened through the identity module's door, withCompany — so nothing here reads a
// session or a table by itself.
export {
  LABELABLE_CONCEPTS,
  LAYER_PARTS,
  addAlias,
  addField,
  addLabel,
  addPendingUnit,
  assignPendingUnitProject,
  editAlias,
  editField,
  editLabel,
  findTemplate,
  lookupInCompany,
  lookupManyInCompany,
  matchPendingIn,
  pendingByCodes,
  matchPendingUnits,
  nearInCompany,
  readLayer,
  renameTemplate,
  resolveSpelling,
  retireItem,
  saveTemplate,
  keepUnitProject,
  setUnitProject,
  settleUnitPlaces,
  type LeftFree,
  type SettledPlace,
  type StillToCome,
  type CodeLookupResult,
  type CompanyLayer,
  type LabelableConcept,
  type MatchScope,
  type LayerAlias,
  type LayerField,
  type LayerLabel,
  type LayerPart,
  type LayerPendingUnit,
  type LayerProblem,
  type LayerPendingProject,
  type LayerTemplate,
  type NearCode,
  type PlaceSource,
  type RunAs,
  type TemplateTarget,
  type UnitPlace,
  type Write,
} from "./store";

// Row NT-D: one pass that matches many waiting units at a time in a company.
export { holdMatches, MatchesBusyError, pressAgain } from "./match-hold";

// Row NT-D: what past imports of the company were about, and every name a file's context may recognise.
export { forgetWorkAreas, readContextNames, rememberWorkAreas } from "./work-areas";

export {
  readFeeSchedule,
  saveFeeSchedule,
  type FeeItemSource,
  type FeeItemView,
  type FeeSaveResult,
  type FeeScheduleView,
} from "./fee-store";

export { createFeeScheduleHandlers, type FeeScheduleHandlers } from "./fee-schedule-http";

// Row 11 (nhap-excel): what one import teaches the company layer, and its undo.
export { learnFromImport, retireLearned, type LearnInput, type LearnedIds } from "./import-learn";

export {
  createCompanyLayerHandlers,
  type CompanyLayerDeps,
  type CompanyLayerHandlers,
} from "./company-layer-http";

// Row DT-5 (du-an-cho-khop): the projects a pending unit can belong to, their search and their one write rule.
export {
  catalogOptions,
  followLinks,
  linkOf,
  readOwnProjects,
  readCompanyProjectNames,
  resolveProject,
  standingProject,
  searchProjects,
  type ProjectChoice,
  type ProjectOption,
  type ProjectProblem,
  type ProjectRefused,
  type ProjectSearch,
  type ResolvedProject,
} from "./projects";
export { createProjectsHandlers, type ProjectsDeps, type ProjectsHandlers } from "./projects-http";

let projects: ProjectsHandlers | undefined;

/** The handlers behind /api/v1/catalog/projects. */
export function projectsHandlers(): ProjectsHandlers {
  projects ??= createProjectsHandlers({ door: actionDoor, withCompany });
  return projects;
}

let handlers: CompanyLayerHandlers | undefined;

/** The handlers behind /api/v1/company-layer. */
export function companyLayerHandlers(): CompanyLayerHandlers {
  handlers ??= createCompanyLayerHandlers({ door: actionDoor, withCompany });
  return handlers;
}

/**
 * The signed-in person's company layer, for screens that read the company's words (the inventory, row 7e); null when
 * there is no session, the person's roles cannot read it, or the database could not be read — the screen then shows
 * the standard words, never another company's.
 */
export async function myCompanyLayer(): Promise<CompanyLayer | null> {
  try {
    const door = await sessionDoor("readCompanyLayer");
    if (typeof door === "string") return null;
    const run: RunAs = (fn) => withCompany(door.pool, door.ctx, fn);
    return await readLayer(run);
  } catch (err) {
    console.error("[lop-rieng] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return null;
  }
}

let feeHandlers: FeeScheduleHandlers | undefined;

/** The handlers behind /api/v1/company/fee-schedule (row 19). */
export function feeScheduleHandlers(): FeeScheduleHandlers {
  feeHandlers ??= createFeeScheduleHandlers({ door: actionDoor, withCompany });
  return feeHandlers;
}

/**
 * The fee schedule of the signed-in person's company, for the inventory's net-to-seller column (row 19); null when there is
 * no session, the person's roles cannot read it, or the database could not be read — the column then stays empty,
 * never another company's numbers.
 */
export async function myFeeSchedule(): Promise<FeeScheduleView | null> {
  try {
    const door = await sessionDoor("readFeeSchedule");
    if (typeof door === "string") return null;
    const run: RunAs = (fn) => withCompany(door.pool, door.ctx, fn);
    return await readFeeSchedule(run);
  } catch (err) {
    console.error("[thue-phi] không đọc được:", err instanceof Error ? err.message : "không rõ");
    return null;
  }
}
