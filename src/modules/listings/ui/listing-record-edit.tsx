"use client";

// The unit record's edit state (VP10-4, design.md §3; state table rows ST-inventory-ho-so-dang-sua, -sua-loi,
// -bo-thay-doi): one outline edit button (label Edit) at the head of the record body under PermittedAction updateListing; pressed, the asking
// price, the five unit attributes and the four listing details become inputs in place (RecordField, T1–T10), and the
// panel's foot holds «Thôi» and «Lưu». One «Lưu» is one `record` change of the parts the person changed, one request;
// «Hoàn tác» sends its undoRecord, one request. A part the server refuses says so under its input; a save that does not
// go through says why on one line above the foot's buttons; every field keeps what was typed. Leaving with a change
// asks the discard question (the panel's question, FRAME_COPY.discard).
import { LockIcon, PencilIcon } from "lucide-react";
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { RecordFoot, useRecordAsk, useRecordLeave } from "@/components/candidate/data-region";
import { untouchedTo, useOpenings } from "@/components/candidate/late-answer";
import { RecordField } from "@/components/candidate/record-field";
import { runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Listing } from "@/generated/ontology";
import { formatMoneyPrecise } from "@/lib/format";
import { label } from "@/modules/company-config";
import {
  NO_PROJECT,
  ProjectField,
  projectRefusal,
  projectToSend,
  sameProjectDraft,
  type ProjectDraft,
  type ProjectPick,
} from "@/modules/company-config/ui";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import { DIRECTION_VALUES } from "../../catalog";
import {
  DETAILS_TEXT_LIMIT,
  FURNISHED_VALUES,
  OCCUPANT_VALUES,
  detailUndoable,
  priceAsksAgain,
  readPrice,
} from "../edit-rules";
import type { WaitingUnitRead } from "../inventory-data";
import { openListingRefusal } from "../messages";
import {
  RECORD_PARTS as CHANGE_PARTS,
  undoRecord,
  unitBefore,
  type Invalid,
  type RecordChange,
  type RecordPart,
} from "../save-door";
import {
  PROPERTY_SUB_TYPES,
  UNIT_ATTRIBUTE_FIELDS,
  effectiveAttributes,
  ownOverCatalog,
  sameAttribute,
  type CatalogAttributes,
  type OwnAttributes,
  type UnitAttributeField,
  ownAttributesOf,
} from "../unit-attributes";

import { fieldsFor, keepOnSave, subtypeOf, type UnitSubtype } from "../field-set";
import {
  LAND_ROAD_FIELDS,
  LOT_SHAPES,
  ROAD_FRONTAGE_TYPES,
  effectiveLandRoad,
  type CatalogLandRoad,
  type LandRoadField,
  type OwnLandRoad,
  type RowRoad,
  ownLandRoadOf,
} from "../land-road";
import { label as conceptLabel } from "@/modules/company-config";

import { CELL_EDIT_COPY } from "./cell-edit-copy";
import {
  DETAILS_NONE,
  DetailsEditContext,
  detailTooLong,
  detailsChangeOf,
  detailsDraftOf,
  type DetailKey,
  type ListingDetails,
  type ProjectHeld,
  type ProjectSent,
} from "./listing-details-edit";
import type { RecordLabels } from "./listing-record-full";
import { RECORD_COPY } from "./record-copy";
import { RecordPriceAsk, type PriceMove } from "./record-price-ask";
import {
  ATTRIBUTE_NONE,
  attributesChangeOf,
  attributesDraftOf,
  readAttributeDraft,
} from "./unit-attributes-edit";
import { LAND_ROAD_COPY, UNIT_ATTRIBUTE_COPY as COPY, attributeText } from "./unit-attribute-copy";
import { isLandChoice, landChangeOf, landDraftOf, landHint, readLandDraft } from "./land-road-edit";

/** Every value the edit state turns into an input, in the record's order (T6). */
export type EditKey = "listPrice" | UnitAttributeField | LandRoadField | DetailKey;

/** Row DT-8: one of the eight land and road values. */
const isLand = (key: string): key is LandRoadField =>
  (LAND_ROAD_FIELDS as readonly string[]).includes(key);

type EditDraft = Record<EditKey, string>;

/** The read record's field key of each input (`data-field`, the same in read and edit). */
const FIELD_OF: Record<EditKey, string> = {
  listPrice: "Listing.listPrice",
  bedroomsTotal: "Unit.bedroomsTotal",
  livingArea: "Unit.livingArea",
  floor: "Unit.floor",
  directionFaces: "Unit.directionFaces",
  propertySubType: "Unit.propertySubType",
  lotSizeArea: "Unit.lotSizeArea",
  buildingAreaTotal: "Unit.buildingAreaTotal",
  lotWidth: "Unit.lotWidth",
  lotDepth: "Unit.lotDepth",
  lotShape: "Unit.lotShape",
  roadFrontageType: "Unit.roadFrontageType",
  roadWidth: "Unit.roadWidth",
  openSides: "Unit.openSides",
  legalStatus: "Listing.legalStatus",
  furnished: "Listing.furnished",
  financing: "Listing.financing",
  occupantType: "Listing.occupantType",
};

/** Whether a part «Còn thiếu» names has an input in the edit state: the kind's own fields (stories, lot size) have none. */
export const isEditKey = (key: string): key is EditKey => key in FIELD_OF;

/** The inputs of each part a record change names, in the record's order (the server names the part it refused). */
const KEYS_OF: Record<RecordPart, readonly EditKey[]> = {
  listPrice: ["listPrice"],
  unitAttributes: [...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS],
  details: ["legalStatus", "furnished", "financing", "occupantType"],
};

/** Row DT-5: the project field of a waiting unit. It is the unit's, so it is no part of the listing's change. */
type InputKey = EditKey | "project";

/** The inputs in the order the record draws them for a unit of `kind`: the unit's in the model's order (DT-7). */
const orderOf = (kind: UnitSubtype | null): readonly InputKey[] => [
  ...KEYS_OF.listPrice,
  ...fieldsFor(kind).filter(
    (f): f is UnitAttributeField | LandRoadField =>
      (UNIT_ATTRIBUTE_FIELDS as readonly string[]).includes(f) || isLand(f),
  ),
  "project",
  ...KEYS_OF.details,
];

/** The id of an input, for its label and for the focus. */
export const editInputId = (key: InputKey) => `record-edit-${key}`;

/** An input as the screen names and shows it, to be copied: read while the edit still stands. */
function inputInWords(key: InputKey): string {
  const id = editInputId(key);
  const input = document.getElementById(id);
  const name = document.querySelector(`label[for="${id}"]`)?.textContent ?? "";
  return `${name}: ${input instanceof HTMLInputElement ? input.value : (input?.textContent ?? "")}`;
}

/** What the record is when the edit button is pressed: the newest listing, its own attributes and its details as last saved. */
export interface RecordEditTarget {
  id: string;
  unitNumber: string;
  listPrice: number | undefined;
  own: OwnAttributes;
  catalog: CatalogAttributes | null;
  details: ListingDetails;
  /** The project's name as the record shows it. */
  subdivisionName: string | null;
  /** Row DT-5: the unit waits for the catalog, with its project; absent for a catalog unit, whose project is read. */
  waiting?: WaitingUnitRead;
  /** Row DT-8: the listing's own land and road values, the catalog unit's and the road of its row. */
  ownLand?: OwnLandRoad;
  catalogLand?: CatalogLandRoad | null;
  rowRoad?: RowRoad | undefined;
}

/** The project field as the record opens it: the project the unit has, or blank (row DT-5). */
function projectDraftOf({ waiting, subdivisionName }: RecordEditTarget): ProjectDraft {
  const has = waiting?.project;
  const name = subdivisionName ?? "";
  if (!has || !name) return NO_PROJECT;
  const pick: ProjectPick =
    "subdivisionKey" in has ? { kind: "catalog", name, ...has } : { kind: "company", name, ...has };
  return { typed: name, pick, exact: [] };
}

/** What the field would send, as one text to compare; null for no project, undefined while the words are none. */
function projectSent(draft: ProjectDraft): string | null | undefined {
  const sent = projectToSend(draft);
  if (!sent.ok) return undefined;
  return sent.choice ? JSON.stringify(sent.choice) : null;
}

/** Whether the person changed the project: text typed back as it was, or the same project chosen again, is no change. */
const projectChanged = (now: ProjectDraft, start: ProjectDraft): boolean =>
  now.typed.trim() !== start.typed.trim() ||
  (now.pick !== null && projectSent(now) !== projectSent(start));

const priceText = (price: number | undefined) =>
  price === undefined ? "" : formatMoneyPrecise(price);

function draftOf(target: RecordEditTarget): EditDraft {
  return {
    listPrice: priceText(target.listPrice),
    ...attributesDraftOf(ownOverCatalog(target.own, target.catalog)),
    ...landDraftOf(target.ownLand ?? {}),
    ...detailsDraftOf(target.details),
  };
}

/** A part's change keeping only the inputs the person changed; null when none is left. */
function touchedOnly<T extends { field: string }>(
  change: T | null,
  draft: EditDraft,
  start: EditDraft,
): T | null {
  if (!change) return null;
  const kept: Record<string, unknown> = { field: change.field };
  for (const [key, value] of Object.entries(change))
    if (key !== "field" && draft[key as EditKey] !== start[key as EditKey]) kept[key] = value;
  return Object.keys(kept).length > 1 ? (kept as T) : null;
}

/** A part of a change without its kind: the shape a record change holds. */
function partOf<T extends { field: string }>(change: T): Omit<T, "field"> {
  const rest: Record<string, unknown> = { ...change };
  delete rest.field;
  return rest as Omit<T, "field">;
}

/** Two changes of one record as one; where both change a value, `over` says it. */
function joined(under: RecordChange, over: RecordChange): RecordChange {
  const attributes = { ...under.unitAttributes, ...over.unitAttributes };
  const details = { ...under.details, ...over.details };
  return {
    ...under,
    ...over,
    ...(Object.keys(attributes).length > 0 ? { unitAttributes: attributes } : {}),
    ...(Object.keys(details).length > 0 ? { details } : {}),
  };
}

/** A record's edit target as `listing` has it: the values the edit reads from the listing, the unit's own stay. */
const withListing = (target: RecordEditTarget, listing: Listing): RecordEditTarget => ({
  ...target,
  listPrice: listing.listPrice ?? target.listPrice,
  own: ownAttributesOf(listing),
  ownLand: ownLandRoadOf(listing),
  details: {
    ...target.details,
    legalStatus: listing.legalStatus,
    furnished: listing.furnished,
    financing: listing.financing,
    occupantType: listing.occupantType,
  },
});

export interface RecordEdit {
  /** The edit state is on: the record draws inputs for every key. */
  editing: boolean;
  /** One field of the edit state, as a RecordField line with its input; null for a unit attribute without row 3h's words. */
  field: (key: EditKey, name?: string) => ReactNode;
  /** Row DT-5: the project as a field; null when it is read text: a catalog unit, or a person who may not assign one. */
  project: ReactNode;
  /** Enters the edit state; focus goes to `key`, the asking price by default. Nothing when the record cannot be edited. */
  start: (key?: EditKey) => boolean;
  /** Runs `go` at once, or after asking the discard question when a field changed; the edit state ends either way. */
  leave: (go: () => void) => void;
  /** The head of the body: the edit button, the reason it is not there, or nothing. */
  head: ReactNode;
  /** The edit state's foot and the question it may ask: drawn by the record wherever it likes. */
  foot: ReactNode;
  /** Ctrl or Cmd+Enter saves (design.md §4: Enter alone does not, many fields share one «Lưu»). */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  /**
   * DT-7: the property subtype the edit state draws and saves by, the chosen one or, when it follows the catalog, the
   * catalog's (null: no kind); undefined when nothing is edited. One value for the rows and the save (S4 round 2).
   */
  subType: string | null | undefined;
}

/**
 * The edit state of one record. `editable`: the listing in view is the newest and open to edit (row 3g's lock); a
 * locked one shows `lockedWhy` in the button's place to a person who may edit. `root` is the record body, where the
 * focus is put back.
 */
export function useRecordEdit({
  target: drawn,
  labels,
  editable,
  lockedWhy,
  root,
}: {
  target: RecordEditTarget;
  labels: RecordLabels;
  editable: boolean;
  lockedWhy: string | undefined;
  root: RefObject<HTMLElement | null>;
}): RecordEdit {
  const api = useContext(DetailsEditContext);
  // An edit begun again while an earlier one is on its way starts from what was sent, and compares with it (row NQ-B).
  const onWay = api?.onWay?.(drawn.id);
  const target = onWay ? withListing(drawn, onWay) : drawn;
  // The project is the unit's, not the listing's: the one last sent or saved, until the page has read it (row NQ-B).
  const projectRead: ProjectHeld = {
    draft: projectDraftOf(drawn),
    unit: unitBefore(drawn.waiting),
  };
  const fromHere = api?.project?.(drawn.id);
  const projectNow = fromHere?.draft ?? projectRead.draft;
  const permitted = usePermitted();
  const words = labels.attributes;
  const may = Boolean(api && labels.edit && permitted("updateListing"));
  const [editFor, setEditFor] = useState<string | null>(null);
  const editing = may && editable && editFor === target.id;
  const [start, setStart] = useState<EditDraft>(() => draftOf(target));
  const [draft, setDraft] = useState<EditDraft>(start);
  const [fromOnWay, setFromOnWay] = useState(false);
  /** Under an edit begun over saves on their way: what the record held without them, to tell the inputs they fill. */
  const [under, setUnder] = useState<{ draft: EditDraft; project: ProjectDraft } | null>(null);
  const [projectStart, setProjectStart] = useState<ProjectDraft>(projectNow);
  const [project, setProject] = useState<ProjectDraft>(projectStart);
  /** The project the page had read when this edit began: it may read another one while the edit is open. */
  const [began, setBegan] = useState<ProjectSent["began"]>(undefined);
  const [tried, setTried] = useState(false);
  const [refused, setRefused] = useState<{ key: InputKey; text: string } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /** The price move the person is asked about; any change of a field takes the question back. */
  const [asking, setAsking] = useState<PriceMove | null>(null);
  const focusNext = useRef<InputKey | "edit" | null>(null);
  const openings = useOpenings();
  const { ask, dialog } = useRecordAsk();

  // Focus moves after the state is drawn: into the asked input on entering, back to the edit button on leaving.
  useEffect(() => {
    const want = focusNext.current;
    if (!want) return;
    focusNext.current = null;
    const el =
      want === "edit"
        ? root.current?.querySelector<HTMLElement>('[data-slot="record-edit"]')
        : document.getElementById(editInputId(want));
    el?.focus();
    if (want !== "edit") el?.scrollIntoView?.({ block: "nearest" });
  });

  // DT-7: the kind the edit state shows, the chosen one or the catalog's; the inputs and the save follow it.
  const chosenSubType =
    draft.propertySubType !== ATTRIBUTE_NONE ? draft.propertySubType : undefined;
  const kind = subtypeOf(chosenSubType ?? target.catalog?.propertySubType ?? null);
  const ORDER = orderOf(kind);
  // Row DT-5: the project of a waiting unit is a field for a person who may also give units a project (T4).
  const projectOpen =
    editing &&
    target.waiting !== undefined &&
    !target.waiting.retired &&
    permitted("assignPendingUnitProject");
  const projectDirty = projectOpen && projectChanged(project, projectStart);
  const dirty =
    editing && ORDER.some((k) => (k === "project" ? projectDirty : draft[k] !== start[k]));
  const stop = () => {
    openings.turn();
    setBusy(false);
    setEditFor(null);
    setAsking(null);
    setTried(false);
    setRefused(null);
    setFailed(null);
  };
  const leaveWords = {
    dirty,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: stop,
    typed: () => {
      const changed = ORDER.filter((k) => (k === "project" ? projectDirty : draft[k] !== start[k]));
      return changed.map(inputInWords).join("\n");
    },
  };
  useRecordLeave(editing ? leaveWords : null);

  if (fromOnWay && !onWay) {
    // Every save this edit started from is answered: a field left as it was shows what is kept, a field typed in stays.
    const kept = draftOf(target);
    setFromOnWay(false);
    setUnder(null);
    // Asked about a move from a price that was only on its way: what is kept may be another one.
    setAsking(null);
    setStart(kept);
    setDraft(untouchedTo(draft, start, kept));
    setProjectStart(projectNow);
    if (!projectChanged(project, projectStart)) setProject(projectNow);
  }

  const effective = effectiveAttributes(target.own, target.catalog);
  const effectiveLand = effectiveLandRoad(target.ownLand ?? {}, target.catalogLand, target.rowRoad);
  /** What is wrong with each input now, by the rules of its own kind; only what the person changed is checked. */
  const problems: Partial<Record<InputKey, string>> = {};
  if (editing) {
    if (projectDirty) {
      const sent = projectToSend(project);
      if (!sent.ok) problems.project = sent.message;
    }
    // A price is changed, never cleared; a listing without one may stay without.
    const empty = draft.listPrice.trim() === "";
    if (draft.listPrice !== start.listPrice && !readPrice(draft.listPrice).ok) {
      if (!empty) problems.listPrice = CELL_EDIT_COPY.notUnderstood(draft.listPrice);
      else if (target.listPrice !== undefined)
        problems.listPrice = RECORD_COPY.priceNeeded(labels.listPrice);
    }
    for (const f of UNIT_ATTRIBUTE_FIELDS) {
      if (draft[f] === start[f]) continue;
      const read = readAttributeDraft(f, draft);
      if (!read.ok) problems[f] = COPY.problem(f, read.problem, draft[f]);
    }
    // Row DT-8 (AC-4): a wrong land or road value is said under its input, never saved quietly.
    for (const f of LAND_ROAD_FIELDS) {
      if (draft[f] === start[f]) continue;
      const read = readLandDraft(f, draft);
      if (!read.ok) problems[f] = LAND_ROAD_COPY.problem(f, read.problem, draft[f]);
    }
    for (const key of ["legalStatus", "financing"] as const)
      if (detailTooLong(target.details, key, draft[key]))
        problems[key] = RECORD_COPY.detailsTooLong(DETAILS_TEXT_LIMIT);
  }
  const errorOf = (key: InputKey): string | undefined =>
    (tried ? problems[key] : undefined) ?? (refused?.key === key ? refused.text : undefined);

  /**
   * The one change of the inputs the person changed since the edit state opened; null when none differs. An input
   * left as it was shown is never sent, so a value someone else saved meanwhile is not written back (S4 round 1).
   */
  const changeOf = (
    target: RecordEditTarget,
    start: EditDraft,
    withProject: boolean,
  ): RecordChange | null => {
    const change: RecordChange = { field: "record" };
    const price = readPrice(draft.listPrice);
    if (draft.listPrice !== start.listPrice && price.ok && price.value !== target.listPrice)
      change.listPrice = price.value;
    const attributes = touchedOnly(
      attributesChangeOf(ownOverCatalog(target.own, target.catalog), draft),
      draft,
      start,
    );
    const landChange = landChangeOf(target.ownLand ?? {}, draft);
    const land = touchedOnly(
      landChange ? { field: "unitAttributes" as const, ...landChange } : null,
      draft,
      start,
    );
    // Hỏi-2 (a): a field the chosen kind does not show keeps its typed value in the draft but is not saved.
    const kept = keepOnSave(
      { ...(attributes ? partOf(attributes) : {}), ...(land ? partOf(land) : {}) },
      kind,
    );
    if (Object.keys(kept).length > 0) change.unitAttributes = kept;
    const details = touchedOnly(detailsChangeOf(target.details, draft), draft, start);
    if (details) change.details = partOf(details);
    const sent = withProject ? projectToSend(project) : null;
    if (sent?.ok) change.project = sent.choice ?? null;
    return change.project !== undefined || CHANGE_PARTS.some((p) => change[p] !== undefined)
      ? change
      : null;
  };

  const begin = (key: EditKey = "listPrice"): boolean => {
    if (!may || !editable) return false;
    // A save of an earlier edit may still be on its way: its answer is not this edit's (row NQ-B).
    openings.turn();
    setBusy(false);
    const fresh = draftOf(target);
    setStart(fresh);
    setDraft(fresh);
    setFromOnWay(onWay !== undefined);
    setUnder(onWay ? { draft: draftOf(drawn), project: projectRead.draft } : null);
    setProjectStart(projectNow);
    setProject(projectNow);
    setBegan({ project: projectRead.unit.project, own: fromHere !== undefined });
    setTried(false);
    setRefused(null);
    setFailed(null);
    setEditFor(target.id);
    focusNext.current = key;
    return true;
  };
  const end = () => {
    stop();
    focusNext.current = "edit";
  };
  // Turning to another listing takes every part of the record with it, so every part is asked about.
  const leave = (go: () => void) => ask(go);

  const save = async (confirmed = false) => {
    if (!api || busy) return;
    setAsking(null);
    setTried(true);
    setRefused(null);
    setFailed(null);
    const wrong = ORDER.find((k) => problems[k] !== undefined);
    if (wrong) {
      document.getElementById(editInputId(wrong))?.focus();
      return;
    }
    const typed = changeOf(target, start, projectDirty);
    if (!typed) {
      end();
      return;
    }
    const from = target.listPrice;
    const to = typed.listPrice;
    if (!confirmed && from !== undefined && to !== undefined && priceAsksAgain(from, to)) {
      setAsking({ from, to });
      return;
    }
    let change = typed;
    /** The inputs an earlier save still on its way fills, left as they were: this press takes them for its own. */
    const counted =
      under &&
      ORDER.filter((k) => k !== "project" && draft[k] === start[k] && start[k] !== under.draft[k]);
    const countsProject =
      under !== null && projectOpen && !projectDirty && projectChanged(project, under.project);
    /** The change with the counted inputs the listing does not hold after all: the save that filled them failed. */
    const remade = (held: Listing): RecordChange => {
      // Its price as it is, none included: the one shown while the earlier save was on its way was not kept.
      const now = { ...withListing(target, held), listPrice: held.listPrice };
      const holds = draftOf(now);
      const against = { ...draft };
      for (const k of counted ?? []) if (k !== "project") against[k] = holds[k];
      const more = changeOf(
        now,
        against,
        countsProject &&
          projectChanged(project, api.project?.(target.id)?.draft ?? projectRead.draft),
      );
      if (more) change = joined(more, typed);
      return change;
    };
    if (under) {
      // From here on they are changes of this edit: kept typed when it fails, and sent by the next «Lưu».
      setStart((now) => ({
        ...now,
        ...Object.fromEntries((counted ?? []).map((k) => [k, under.draft[k as EditKey]])),
      }));
      if (countsProject) setProjectStart(under.project);
    }
    // What the listing held before, for «Hoàn tác»: the record's values, which are the grid's last save when there is one.
    let before = {
      ...target.own,
      ...target.ownLand,
      listPrice: target.listPrice,
      legalStatus: target.details.legalStatus,
      furnished: target.details.furnished,
      financing: target.details.financing,
      occupantType: target.details.occupantType,
    } as Listing;
    const said = projectDirty || countsProject ? projectToSend(project) : null;
    const choice = said?.ok ? (said.choice ?? null) : undefined;
    setBusy(true);
    const still = openings.sent();
    const outcome = await api.write(
      target.id,
      change,
      new Date().toISOString(),
      undefined,
      choice === undefined
        ? undefined
        : {
            gives: { draft: project, unit: { project: choice } },
            read: projectRead,
            ...(began ? { began } : {}),
          },
      under ? remade : undefined,
    );
    if (still()) setBusy(false);
    api.changed();
    if (outcome === "saved") {
      // With an earlier save ahead, only its answer says what this one went over.
      if (onWay) before = api.before?.(target.id) ?? before;
      if (still()) end();
      // Row DT-5: a save that matched the unit leaves its project to the catalog, so the undo leaves it alone too.
      const projectWas = api.projectBefore?.(target.id) ?? projectRead;
      const back = undoRecord(
        before,
        change,
        api.matched?.(target.id) ? undefined : projectWas.unit,
      );
      const undoable =
        (back.project !== undefined || CHANGE_PARTS.some((p) => back[p] !== undefined)) &&
        detailUndoable(back.details?.legalStatus) &&
        detailUndoable(back.details?.financing);
      const what = RECORD_COPY.detailsWhat(labels.unit, target.unitNumber);
      await runDoorChange({
        done: RECORD_COPY.detailsDone(what),
        undone: RECORD_COPY.detailsUndone(what),
        write: () => Promise.resolve("saved"),
        undo: undoable
          ? async () => {
              const result = await api.write(
                target.id,
                back,
                new Date().toISOString(),
                undefined,
                back.project === undefined ? undefined : { gives: projectWas, read: projectRead },
              );
              if (result === "saved") api.changed();
              return result;
            }
          : undefined,
        failed: (why) => RECORD_COPY.detailsFailed(why),
        undoFailed: (why) => RECORD_COPY.detailsUndoFailed(what, why),
      });
      return;
    }
    const why = api.refusal?.(target.id) ?? null;
    if (!still()) {
      // The edit that sent it was left: said as a result, never as an error of the edit open now.
      notifyResult({ message: toldLater(outcome, change, why) });
      return;
    }
    if (why?.rule === "record") {
      // The server names the part: the error stands under its first changed input (T8).
      const key = KEYS_OF[why.part].find((k) => draft[k] !== start[k]) ?? KEYS_OF[why.part][0]!;
      setRefused({ key, text: RECORD_COPY.editPartRefused });
      focusNext.current = key;
      return;
    }
    const aboutProject = change.project !== undefined && why ? projectWhy(why) : null;
    if (aboutProject) {
      setRefused({ key: "project", text: aboutProject });
      focusNext.current = "project";
      return;
    }
    setFailed(outcome === "refused" ? FRAME_COPY.refusedAction : RECORD_COPY.editFailed(outcome));
  };

  /** Why a save did not go through, once its edit was left: the edit's own words speak of fields still open. */
  const toldLater = (
    outcome: Exclude<WriteOutcome, "saved">,
    change: RecordChange,
    why: Invalid | null,
  ): string => {
    if (why?.rule === "record") return RECORD_COPY.editPartRefused;
    return (
      (change.project !== undefined && why ? projectWhy(why) : null) ??
      (outcome === "refused"
        ? FRAME_COPY.refusedAction
        : CELL_EDIT_COPY.saveFailed(
            RECORD_COPY.detailsWhat(labels.unit, target.unitNumber),
            outcome,
          ))
    );
  };

  /** Why the server would not take the project, for its own field; null when the refusal is about something else. */
  const projectWhy = (why: Invalid): string | null => {
    if (why.rule === "project") return projectRefusal(why.problem);
    if (why.rule === "project-locked")
      return RECORD_COPY.projectLocked(labels.unit, label("Catalog"), labels.subdivision);
    return why.rule === "unit-open" ? openListingRefusal(why.unitNumber) : null;
  };

  const set = (key: EditKey, value: string) => {
    // Nothing is taken once the edit is sent: its answer closes the edit, and words typed since would go with it.
    if (busy) return;
    setDraft((now) => ({ ...now, [key]: value }));
    setAsking(null);
    if (refused?.key === key) setRefused(null);
  };

  const labelOf = (key: EditKey, name?: string): string =>
    name !== undefined
      ? name
      : isLand(key)
        ? key
        : key === "listPrice"
          ? labels.listPrice
          : key === "bedroomsTotal"
            ? labels.bedrooms
            : key === "livingArea"
              ? labels.livingArea
              : key === "floor"
                ? labels.floor
                : key === "directionFaces"
                  ? labels.direction
                  : key === "propertySubType"
                    ? labels.propertyType
                    : labels.parts[key];

  /** Under an attribute's input: the catalog's value while the typed one would differ from it (row 3h's mark). */
  const catalogLine = (f: UnitAttributeField): ReactNode => {
    if (!words) return null;
    const c = effective[f].catalogValue;
    const read = readAttributeDraft(f, draft);
    if (c === null || !read.ok || read.value === null || sameAttribute(read.value, c)) return null;
    return (
      <FieldDescription data-slot="attribute-catalog-line">
        {COPY.catalogLine(words, attributeText(words, f, c))}
      </FieldDescription>
    );
  };

  /** Row DT-8: under a land or road input, the catalog's value while the typed one would differ from it. */
  const landCatalogLine = (f: LandRoadField, shown: string | undefined): ReactNode => {
    if (!words || shown === undefined) return null;
    const c = effectiveLand[f].catalogValue;
    const read = readLandDraft(f, draft);
    if (c === null || !read.ok || read.value === null || sameAttribute(read.value, c)) return null;
    return (
      <FieldDescription data-slot="attribute-catalog-line">
        {COPY.catalogLine(words, shown)}
      </FieldDescription>
    );
  };

  /** Under the asking price: how it reads, as the grid's price cell says it; an error under the input says it instead. */
  const priceLine = (): ReactNode => {
    const read = readPrice(draft.listPrice);
    return (
      <FieldDescription data-slot="record-price-read">
        {read.ok
          ? CELL_EDIT_COPY.readAs(read.value)
          : draft.listPrice.trim() === ""
            ? CELL_EDIT_COPY.hint
            : CELL_EDIT_COPY.notUnderstood(draft.listPrice)}
      </FieldDescription>
    );
  };

  const typed = (key: EditKey, name?: string): ReactNode => {
    const error = errorOf(key);
    const land = isLand(key) ? key : null;
    const hint = land ? landHint(land, effectiveLand[land].catalogValue) : undefined;
    const attribute = (UNIT_ATTRIBUTE_FIELDS as readonly string[]).includes(key)
      ? (key as UnitAttributeField)
      : null;
    const c = attribute ? effective[attribute].catalogValue : null;
    return (
      <RecordField
        key={key}
        label={labelOf(key, name)}
        mode="edit"
        field={FIELD_OF[key]}
        htmlFor={editInputId(key)}
        optional={key !== "listPrice"}
        error={error}
      >
        <Input
          id={editInputId(key)}
          data-edit-field={key}
          value={draft[key]}
          readOnly={busy}
          inputMode={
            key === "livingArea" || (land && land !== "openSides")
              ? "decimal"
              : key === "bedroomsTotal" || key === "openSides"
                ? "numeric"
                : undefined
          }
          placeholder={
            key === "listPrice"
              ? CELL_EDIT_COPY.hint
              : land
                ? hint
                : attribute && c !== null && words
                  ? attributeText(words, attribute, c as never)
                  : undefined
          }
          aria-invalid={error ? true : undefined}
          onChange={(event) => set(key, event.target.value)}
        />
        {attribute ? catalogLine(attribute) : land ? landCatalogLine(land, hint) : null}
        {key === "listPrice" && !error ? priceLine() : null}
      </RecordField>
    );
  };

  const choice = (
    key: EditKey,
    items: readonly { value: string; label: string }[],
    name?: string,
  ): ReactNode => {
    const attribute = key === "directionFaces" || key === "propertySubType" ? key : null;
    return (
      <RecordField
        key={key}
        label={labelOf(key, name)}
        mode="edit"
        field={FIELD_OF[key]}
        htmlFor={editInputId(key)}
        optional
        error={errorOf(key)}
      >
        <Select
          value={draft[key]}
          readOnly={busy}
          onValueChange={(value) => set(key, String(value))}
          items={[...items]}
        >
          <SelectTrigger id={editInputId(key)} data-edit-field={key}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {attribute ? catalogLine(attribute) : null}
      </RecordField>
    );
  };

  const field = (key: EditKey, name?: string): ReactNode => {
    // Without row 3h's words the unit attributes are not the record's to edit: the record reads them as text.
    if (((UNIT_ATTRIBUTE_FIELDS as readonly string[]).includes(key) || isLand(key)) && !words)
      return null;
    // Row DT-8: the lot's shape and the road's type are chosen from the model's values, or follow the catalog.
    if (isLand(key) && isLandChoice(key) && words) {
      const prefix = key === "lotShape" ? "LotShape" : "RoadFrontage";
      const values: readonly string[] = key === "lotShape" ? LOT_SHAPES : ROAD_FRONTAGE_TYPES;
      const word = (v: string) => conceptLabel(`${prefix}${v.replace(/ /g, "")}` as never);
      const c = effectiveLand[key].catalogValue;
      return choice(
        key,
        [
          ...values.map((v) => ({ value: v, label: word(v) })),
          {
            value: ATTRIBUTE_NONE,
            label:
              c === null
                ? COPY.followCatalog(words)
                : `${COPY.followCatalog(words)} · ${word(String(c))}`,
          },
        ],
        name,
      );
    }
    if (key === "directionFaces" || key === "propertySubType") {
      if (!words) return null;
      const c = effective[key].catalogValue;
      const values: readonly string[] =
        key === "directionFaces" ? DIRECTION_VALUES : PROPERTY_SUB_TYPES;
      return choice(key, [
        ...values.map((v) => ({ value: v, label: attributeText(words, key, v as never) })),
        {
          value: ATTRIBUTE_NONE,
          label:
            c === null
              ? COPY.followCatalog(words)
              : `${COPY.followCatalog(words)} · ${attributeText(words, key, c as never)}`,
        },
      ]);
    }
    if (key === "furnished")
      return choice(key, [
        ...FURNISHED_VALUES.map((v) => ({ value: v as string, label: labels.furnishedValues[v] })),
        { value: DETAILS_NONE, label: RECORD_COPY.detailsNone },
      ]);
    if (key === "occupantType")
      return choice(key, [
        ...OCCUPANT_VALUES.map((v) => ({ value: v as string, label: labels.occupantValues[v] })),
        { value: DETAILS_NONE, label: RECORD_COPY.detailsNone },
      ]);
    return typed(key, name);
  };

  const projectField: ReactNode = projectOpen ? (
    <RecordField
      label={labels.subdivision}
      mode="edit"
      field="Listing.subdivisionName"
      htmlFor={editInputId("project")}
      optional
      error={errorOf("project")}
    >
      <ProjectField
        id={editInputId("project")}
        draft={project}
        onChange={(next) => {
          // An answer of the search changes the draft too; only the person's own change takes the sentence away.
          if (!sameProjectDraft(next, project) && refused?.key === "project") setRefused(null);
          if (!sameProjectDraft(next, project)) setAsking(null);
          setProject(next);
        }}
        invalid={errorOf("project") !== undefined}
        readOnly={busy}
      />
    </RecordField>
  ) : null;

  const head: ReactNode = editing ? null : may && editable ? (
    <PermittedAction action="updateListing">
      <Button
        variant="outline"
        size="sm"
        data-action="updateListing"
        data-slot="record-edit"
        onClick={() => begin()}
      >
        <PencilIcon aria-hidden="true" />
        {labels.edit}
      </Button>
    </PermittedAction>
  ) : may && lockedWhy ? (
    // A blocked edit keeps its place: a quiet line with the lock and the reason, never a dimmed button.
    <p
      data-slot="record-edit-locked"
      className="flex items-center gap-1 text-xs text-muted-foreground"
    >
      <LockIcon aria-hidden="true" className="size-3.5" />
      {lockedWhy}
    </p>
  ) : null;

  const foot: ReactNode = (
    <>
      {editing ? (
        <RecordFoot>
          <div
            data-slot="record-edit-foot"
            className="flex flex-col gap-2 border-t bg-background p-4"
          >
            {failed ? (
              <p role="alert" data-slot="record-edit-error" className="text-sm text-destructive">
                {failed}
              </p>
            ) : null}
            {asking ? (
              <RecordPriceAsk
                move={asking}
                onCancel={() => {
                  setAsking(null);
                  focusNext.current = "listPrice";
                }}
                onConfirm={() => void save(true)}
              />
            ) : (
              <div className="flex items-center gap-2 md:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  data-slot="record-edit-cancel"
                  onClick={() => ask(end, leaveWords)}
                >
                  {FRAME_COPY.confirm.cancel}
                </Button>
                {/* Refused, or changed elsewhere meanwhile: «Thôi» only — a second «Lưu» would write over the new
                  version with what this draft started from. */}
                {failed === FRAME_COPY.refusedAction ||
                failed === RECORD_COPY.editFailed("conflict") ? null : (
                  // Below 768 px «Lưu» takes the rest of the row, «Thôi» beside it (design.md §4).
                  <div className="max-md:flex-1">
                    <Button
                      type="button"
                      data-slot="record-edit-save"
                      disabled={busy}
                      className="w-full"
                      onClick={() => void save()}
                    >
                      {busy ? RECORD_COPY.detailsBusy : RECORD_COPY.detailsSubmit}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </RecordFoot>
      ) : null}
      {dialog}
    </>
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!editing || event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    void save();
  };

  return {
    editing,
    field,
    project: projectField,
    start: begin,
    leave,
    head,
    foot,
    onKeyDown,
    subType: editing ? (chosenSubType ?? target.catalog?.propertySubType ?? null) : undefined,
  };
}
