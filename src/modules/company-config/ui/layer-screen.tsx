"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import {
  customColumn,
  typedColumn,
  valueColumn,
  type TypedColumn,
  type ValueTone,
} from "@/components/candidate/column-kind";
import { DataRegion, type GridRow, type RegionStatus } from "@/components/candidate/data-region";
import type { GridView } from "@/components/candidate/grid-view";
import type { RecordAction } from "@/components/candidate/row-actions";
import {
  StateMenu,
  countByState,
  filtersWithState,
  focusStateMenu,
  litStateOf,
} from "@/components/candidate/state-menu";
import { useWayBack } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { PageHeader } from "@/components/templates/page-header";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import { label } from "../index";
import { STANDARD_VALUE_SETS, type FieldKind } from "../rules";
import type { CompanyLayer } from "../layer-types";

import { useAssignPick, type AssignDraft } from "./assign-project";
import { LAYER_COPY as C, PART_TITLE, type ForcedState, type GridPart } from "./copy";
import { useLayerCellEdit } from "./layer-cell-edit";
import { MATCH_STATES, matchStateFrom, writeMatchAddress, type MatchState } from "./match-address";
import {
  AliasDialog,
  FieldDialog,
  LabelDialog,
  LAYER_API,
  RenameDialog,
  useLayerSends,
  type AliasDraft,
  type FieldDraft,
  type LabelDraft,
  type LayerSends,
  type RenameDraft,
  send,
  type SpellingField,
} from "./layer-dialogs";

/** Names of the standard fields a spelling can stand for, from the label table. */
const STANDARD_FIELD_NAME: Record<string, ConceptCode> = {
  "Listing.standardStatus": "StandardStatus",
  "Listing.withdrawnReason": "WithdrawnReason",
  "Unit.directionFaces": "DirectionFaces",
  // Row NT-C2: four more closed fields the company's dictionary keeps.
  "Unit.propertySubType": "PropertySubType",
  "Listing.feeInclusion": "FeeInclusion",
  "Listing.furnished": "Furnished",
  "Listing.occupantType": "OccupantType",
};

export const fieldName = (field: string, layer: CompanyLayer): string => {
  const standard = STANDARD_FIELD_NAME[field];
  if (standard) return label(standard);
  return layer.fields.find((f) => f.code === field)?.name ?? field;
};

/** How a standard value reads: a status or another closed value by its label, a direction as written. */
const VALUE_WORD: Record<string, Record<string, ConceptCode>> = {
  "Listing.withdrawnReason": {
    sold_elsewhere: "WithdrawnSoldElsewhere",
    owner_changed_mind: "WithdrawnOwnerChangedMind",
    unreachable: "WithdrawnUnreachable",
  },
  "Unit.propertySubType": {
    Condominium: "SubTypeCondominium",
    Townhouse: "SubTypeTownhouse",
    "Single Family Residence": "SubTypeSingleFamily",
    "Unimproved Land": "SubTypeLand",
  },
  "Listing.feeInclusion": { Included: "FeeIncluded", Excluded: "FeeExcluded" },
  "Listing.furnished": {
    Furnished: "FurnishedFull",
    Partially: "FurnishedPartial",
    Unfurnished: "FurnishedNone",
  },
  "Listing.occupantType": {
    Owner: "OccupantOwner",
    Tenant: "OccupantTenant",
    Vacant: "OccupantVacant",
  },
};
export function valueText(field: string, value: string): string {
  if (field === "Listing.standardStatus") return label(`Status${value}` as ConceptCode);
  const word = VALUE_WORD[field]?.[value];
  return word ? label(word) : value;
}

/** The fields a spelling may stand for: the standard closed sets, then the company's single choice fields. */
function spellingFields(layer: CompanyLayer): SpellingField[] {
  return [
    ...Object.entries(STANDARD_VALUE_SETS).map(([field, values]) => ({
      field,
      name: fieldName(field, layer),
      values: values.map((v) => ({ value: v, text: valueText(field, v) })),
    })),
    ...layer.fields
      .filter((f) => f.kind === "single_select")
      .map((f) => ({
        field: f.code,
        name: f.name,
        values: f.options.map((o) => ({ value: o, text: o })),
      })),
  ];
}

/** Row NQ-C, AC-5: a pending unit's state is a code; the words are the screen's, the colour is the code's. */
const STATE_FIELD = "custom.state" as const;
const STATE_WORDS: Record<MatchState, string> = { waiting: C.waiting, matched: C.matchedState };
const STATES = MATCH_STATES.map((value) => ({ value, label: STATE_WORDS[value] }));
const STATE_COLUMN: TypedColumn = {
  ...valueColumn({
    field: STATE_FIELD,
    header: C.col.state,
    kind: "text",
    valueLabels: STATE_WORDS,
  }),
  valueTones: { waiting: "waiting", matched: "done" } satisfies Record<MatchState, ValueTone>,
  filterBy: { as: "choice", order: MATCH_STATES },
};

/** Columns and rows of one part, in the words of the screen. */
function partGrid(
  part: GridPart,
  layer: CompanyLayer,
): { columns: TypedColumn[]; rows: GridRow[] } {
  switch (part) {
    case "labels":
      return {
        columns: [
          typedColumn({ field: "CompanyLabel.concept", header: C.col.concept }),
          typedColumn({ field: "CompanyLabel.label", header: C.col.own }),
        ],
        rows: layer.labels.map((l) => ({
          id: l.id,
          "CompanyLabel.concept": label(l.concept as ConceptCode),
          "CompanyLabel.label": l.label,
        })),
      };
    case "fields":
      return {
        columns: [
          typedColumn({ field: "CustomField.name", header: C.col.name }),
          typedColumn({ field: "CustomField.kind", header: C.col.kind }),
          customColumn({ code: "options", header: C.col.options, kind: "text" }),
        ],
        rows: layer.fields.map((f) => ({
          id: f.code,
          "CustomField.name": f.name,
          "CustomField.kind": C.kinds[f.kind],
          "custom.options": f.options.join(", ") || null,
        })),
      };
    case "aliases":
      return {
        columns: [
          typedColumn({ field: "CompanyValueAlias.field", header: C.col.field }),
          typedColumn({ field: "CompanyValueAlias.raw", header: C.col.raw }),
          typedColumn({ field: "CompanyValueAlias.value", header: C.col.value }),
        ],
        rows: layer.aliases.map((a) => ({
          id: a.id,
          "CompanyValueAlias.field": fieldName(a.field, layer),
          "CompanyValueAlias.raw": a.raw,
          "CompanyValueAlias.value": valueText(a.field, a.value),
        })),
      };
    case "pending-units":
      return {
        columns: [
          typedColumn({ field: "PendingUnit.rawCode", header: C.col.code }),
          // Row NT-G: the project the unit belongs to, by its name; empty until someone gives it one.
          typedColumn({ field: "PendingUnit.subdivisionKey", header: C.col.project }),
          STATE_COLUMN,
        ],
        rows: layer.pendingUnits.map((p) => ({
          id: p.id,
          "PendingUnit.rawCode": p.rawCode,
          "PendingUnit.subdivisionKey": p.subdivisionName ?? p.subdivisionKey,
          [STATE_FIELD]: (p.matchedAt ? "matched" : "waiting") satisfies MatchState,
        })),
      };
    case "templates":
      return {
        columns: [
          typedColumn({ field: "ImportTemplate.name", header: C.col.template }),
          customColumn({ code: "columns", header: C.col.columns, kind: "count" }),
        ],
        rows: layer.templates.map((t) => ({
          id: t.id,
          "ImportTemplate.name": t.name,
          "custom.columns": t.signature.length,
        })),
      };
  }
}

type Load = { kind: "loading" } | { kind: "error" } | { kind: "ready"; layer: CompanyLayer };

/** An edit dialog opened from a row's «…»: which part, which row. */
type Editing = { part: GridPart; id: string } | null;

/** The way back to each kind of box this screen opens, once it was left and its save failed (way-back.ts). */
function useLayerWays() {
  return {
    labels: useWayBack<LabelDraft>(),
    fields: useWayBack<FieldDraft>(),
    aliases: useWayBack<AliasDraft>(),
    templates: useWayBack<RenameDraft>(),
    assign: useWayBack<AssignDraft>(),
  };
}
type LayerWays = ReturnType<typeof useLayerWays>;

/**
 * The company layer screen (row 7e, shape A): the screen's title heads the page, and the part chosen in the App Shell's second column fills the content
 * area as one grid, with its add button at the head and «…» at the end of each row, each through the permission
 * table (row 9e). Nothing is deleted: retiring stops using a row and keeps its history.
 */
export function CompanyLayerScreen({
  part,
  concepts,
  forced: forcedAtOpen,
  match,
}: {
  part: GridPart;
  /** The concepts a company may give its own words. */
  concepts: readonly string[];
  /** A region state a development build opens with `?state=`, as the inventory does; never set in production. */
  forced?: ForcedState | undefined;
  /** Pending units only: the state the address filters on (`?match=`); a word it does not know filters nothing. */
  match?: string | undefined;
}) {
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  // «Thử lại» and «Tải lại» drop a forced state, as the inventory does: the next read is a real one.
  const [forced, setForced] = useState<ForcedState | undefined>(forcedAtOpen);
  const [tick, setTick] = useState(0);
  // A read after a cut line keeps what is on screen when it fails too (row NQ-B).
  const quiet = useRef(false);
  const [editing, setEditing] = useState<Editing>(null);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  // Row NQ-C, AC-5: the state button is the grid's own filter on the state column seen another way, as on the inventory.
  // A pick reopens the grid (its key holds `picked`) on the same arrangement with that one filter changed.
  const byState = part === "pending-units";
  const [opening, setOpening] = useState(() => {
    const state = byState ? matchStateFrom(match) : null;
    return state ? filtersWithState({}, STATE_FIELD, state) : {};
  });
  const [view, setView] = useState<GridView | null>(null);
  const [picked, setPicked] = useState<{ n: number; view?: GridView }>({ n: 0 });
  // Pressing the open entry again opens the part afresh, as on the inventory: its address names no state then.
  const { reopened } = usePlaceChange();
  const [openedAt, setOpenedAt] = useState(reopened);
  if (openedAt !== reopened) {
    setOpenedAt(reopened);
    if (byState) {
      setOpening({});
      setView(null);
      setPicked((p) => ({ n: p.n + 1 }));
    }
  }
  const filters = view?.filters ?? opening;
  const lit = litStateOf(filters, STATE_FIELD, MATCH_STATES);
  useEffect(() => {
    if (byState && view) writeMatchAddress(lit === "several" ? null : lit);
  }, [byState, view, lit]);
  // The button the keyboard was on goes with the reopened grid; the new one takes it once that grid stands.
  const pickedNow = useRef(false);
  useEffect(() => {
    if (!pickedNow.current) return;
    pickedNow.current = false;
    focusStateMenu();
  }, [picked]);

  useEffect(() => {
    // A forced loading state stays loading: nothing is read.
    if (forced === "loading") return;
    let alive = true;
    const keep = quiet.current;
    quiet.current = false;
    fetch(LAYER_API, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as CompanyLayer;
      })
      .then(
        (layer) => alive && setLoad({ kind: "ready", layer }),
        () => alive && !keep && setLoad({ kind: "error" }),
      );
    return () => {
      alive = false;
    };
  }, [tick, forced]);

  const done = (message: string) => {
    notifyResult({ message });
    reload();
  };
  const reread = () => {
    quiet.current = true;
    reload();
  };
  const title = label(PART_TITLE[part]);
  // Every place of the settings entry heads Settings › <place> (row IA-1, design/ia.md rule T-3).
  const screenTitle = label("Settings");
  const layer = load.kind === "ready" ? load.layer : null;

  // The dialogs and the cells write the same rows: one record of what is on its way.
  const sends = useLayerSends(layer, reread);

  const ways = useLayerWays();
  const head = headButton(part, layer, concepts, done, ways);
  const permitted = usePermitted();
  const loaded: RegionStatus =
    load.kind === "loading" ? "loading" : load.kind === "error" ? "error" : "ready";
  const status: RegionStatus =
    forced === "loading" || forced === "error" || forced === "forbidden" || forced === "partial"
      ? forced
      : forced === "empty"
        ? "ready"
        : loaded;
  const full = layer ? partGrid(part, layer) : { columns: partGrid(part, EMPTY).columns, rows: [] };
  const grid =
    forced === "empty"
      ? { ...full, rows: [] }
      : forced === "partial"
        ? { ...full, rows: full.rows.slice(0, Math.ceil(full.rows.length / 2)) }
        : full;
  // Row NT-G: a person who may give pending units a project ticks them on the grid and presses from the strip.
  const assignPick = useAssignPick({
    on: part === "pending-units" && permitted("assignPendingUnitProject"),
    rowIds: grid.rows.map((r) => r.id),
    unitWord: label("Unit").toLocaleLowerCase("vi"),
    done,
    way: ways.assign,
    reread,
  });

  const rowActions = (row: GridRow): RecordAction[] => {
    const name = rowName(part, row);
    const edit: RecordAction[] =
      part === "pending-units"
        ? []
        : [
            {
              action: "editCompanyLayer",
              label: part === "templates" ? label("RenameTemplate") : label("Edit"),
              onSelect: () => setEditing({ part, id: row.id }),
            },
          ];
    return [
      ...edit,
      {
        action: "retireCompanyLayer",
        label: label("RetireItem"),
        remove: {
          verb: `${label("RetireItem")} ${name}`,
          what: C.retireWhat,
          done: C.retired(name),
          apply: async () => {
            const r = await send(`${part}/${encodeURIComponent(row.id)}/retire`, "POST");
            reload();
            if (!r.ok) throw new Error(r.errors["form"] ?? C.failed);
          },
        },
      },
    ];
  };

  return (
    <div className="flex flex-col gap-4" data-part={part} data-state={load.kind}>
      <PageHeader title={screenTitle} action={head} />
      <p className="text-sm text-muted-foreground">{C.partWhy[part]}</p>
      <DataRegion
        key={picked.n}
        title={title}
        resizeName={`layer-${part}`}
        columns={grid.columns}
        rows={grid.rows}
        status={status}
        onRetry={() => {
          setForced(undefined);
          setLoad({ kind: "loading" });
          reload();
        }}
        emptyWhy={C.empty[part](permitted("addCompanyLayer") ? addName(part) : null, title)}
        headAction={head}
        {...(byState
          ? {
              initialFilters: opening,
              ...(picked.view ? { initialView: picked.view } : {}),
              onViewChange: setView,
              toolbarFilter: {
                ...(lit === "several" ? {} : { told: STATE_FIELD }),
                node: (
                  <StateMenu
                    concept={C.col.state}
                    states={STATES}
                    lit={lit}
                    counts={countByState(
                      grid.rows,
                      grid.columns,
                      filters,
                      STATE_FIELD,
                      MATCH_STATES,
                    )}
                    onPick={(state) => {
                      const now = view ?? {
                        filters: opening,
                        sort: [],
                        grouped: false,
                        hidden: [],
                      };
                      pickedNow.current = true;
                      setPicked((p) => ({
                        n: p.n + 1,
                        view: { ...now, filters: filtersWithState(filters, STATE_FIELD, state) },
                      }));
                    }}
                  />
                ),
              },
            }
          : {})}
        rowActions={(row) => ({ actions: rowActions(row), mine: true })}
        cellEdit={useLayerCellEdit(part, layer, done, sends)}
        {...(assignPick ? { rowSelection: assignPick } : {})}
      />
      {layer && editing
        ? editDialog(editing, layer, concepts, sends, setEditing, done, reload, ways)
        : null}
      {openedAgain(ways, layer, concepts, sends, done, reload)}
      {assignPick?.again}
    </div>
  );
}

const EMPTY: CompanyLayer = {
  labels: [],
  fields: [],
  aliases: [],
  pendingUnits: [],
  templates: [],
  pendingProjects: [],
};

function rowName(part: GridPart, row: GridRow): string {
  const key = {
    labels: "CompanyLabel.label",
    fields: "CustomField.name",
    aliases: "CompanyValueAlias.raw",
    "pending-units": "PendingUnit.rawCode",
    templates: "ImportTemplate.name",
  }[part] as keyof GridRow;
  return String(row[key] ?? "");
}

/** The name of the add button at the head of a part, for the sentence of its empty region; none where no one adds by hand. */
function addName(part: GridPart): string | null {
  const concept = ADD_BUTTON[part];
  return concept ? label(concept) : null;
}

const ADD_BUTTON: Record<GridPart, ConceptCode | null> = {
  labels: "AddCompanyLabel",
  fields: "AddCustomField",
  aliases: "AddValueAlias",
  "pending-units": null,
  templates: null,
};

/** The button at the head of a part, from the button table of the row: add, or match on pending units; none on templates. */
function headButton(
  part: GridPart,
  layer: CompanyLayer | null,
  concepts: readonly string[],
  done: (message: string) => void,
  ways: LayerWays,
): ReactNode {
  switch (part) {
    case "labels":
      return (
        <PermittedAction action="addCompanyLayer">
          <LabelDialog concepts={concepts} onDone={done} onLeft={ways.labels.offer} />
        </PermittedAction>
      );
    case "fields":
      return (
        <PermittedAction action="addCompanyLayer">
          <FieldDialog onDone={done} onLeft={ways.fields.offer} />
        </PermittedAction>
      );
    case "aliases":
      return (
        <PermittedAction action="addCompanyLayer">
          <AliasDialog
            fields={layer ? spellingFields(layer) : []}
            onDone={done}
            onLeft={ways.aliases.offer}
          />
        </PermittedAction>
      );
    case "pending-units":
      return (
        <PermittedAction action="matchPendingUnits">
          <MatchButton done={done} />
        </PermittedAction>
      );
    case "templates":
      return null;
  }
}

function MatchButton({ done }: { done: (message: string) => void }) {
  const [busy, setBusy] = useState(false);
  // An import of the company at work can keep it waiting: off, in words, and still the place the keyboard stands on.
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={busy}
      focusableWhenDisabled
      onClick={async () => {
        setBusy(true);
        try {
          const res = await fetch("/api/v1/company-layer/pending-units/match", { method: "POST" });
          if (res.status === 403) notifyResult({ message: FRAME_COPY.refusedAction });
          else if (!res.ok) notifyResult({ message: C.failed });
          else {
            const r = (await res.json()) as { matched: number; waiting: number };
            done(C.matched(r.matched, r.waiting));
          }
        } catch {
          notifyResult({ message: C.failed });
        } finally {
          setBusy(false);
        }
      }}
    >
      <span aria-live="polite">{busy ? C.matching : label("MatchPendingUnits")}</span>
    </Button>
  );
}

/** The edit dialog a row's «…» opened. */
function editDialog(
  editing: NonNullable<Editing>,
  layer: CompanyLayer,
  concepts: readonly string[],
  sends: LayerSends,
  set: (e: Editing) => void,
  done: (message: string) => void,
  reload: () => void,
  ways: LayerWays,
): ReactNode {
  const close = (open: boolean) => {
    if (!open) set(null);
  };
  const key = `${editing.part}:${editing.id}`;
  switch (editing.part) {
    case "labels": {
      const l = layer.labels.find((x) => x.id === editing.id);
      return l ? (
        <LabelDialog
          key={key}
          concepts={concepts}
          editing={l}
          sends={sends}
          open
          setOpen={close}
          onDone={done}
          onLeft={ways.labels.offer}
        />
      ) : null;
    }
    case "fields": {
      const f = layer.fields.find((x) => x.code === editing.id);
      return f ? (
        <FieldDialog
          key={key}
          editing={{ code: f.code, name: f.name, kind: f.kind as FieldKind, options: f.options }}
          sends={sends}
          open
          setOpen={close}
          onDone={done}
          onStale={reload}
          onLeft={ways.fields.offer}
        />
      ) : null;
    }
    case "aliases": {
      const a = layer.aliases.find((x) => x.id === editing.id);
      return a ? (
        <AliasDialog
          key={key}
          fields={spellingFields(layer)}
          editing={a}
          sends={sends}
          open
          setOpen={close}
          onDone={done}
          onLeft={ways.aliases.offer}
        />
      ) : null;
    }
    case "templates": {
      const t = layer.templates.find((x) => x.id === editing.id);
      return t ? (
        <RenameDialog
          key={key}
          editing={t}
          sends={sends}
          open
          setOpen={close}
          onDone={done}
          onLeft={ways.templates.offer}
        />
      ) : null;
    }
    case "pending-units":
      return null;
  }
}

/** Behind the permission of what the box does: a change to what is there, or a new one. */
const permitted = (edits: boolean, box: ReactNode) =>
  edits ? (
    <PermittedAction action="editCompanyLayer">{box}</PermittedAction>
  ) : (
    <PermittedAction action="addCompanyLayer">{box}</PermittedAction>
  );

/**
 * The box «Mở lại» brought back, on its own words. It stands beside the grid, not under the button that opened it: that
 * one may be gone (the empty state's button, a row someone else moved). The row it edits is the one the screen shows, or
 * the one it was sent about while the list cannot be read.
 */
function openedAgain(
  { labels, fields, aliases, templates }: LayerWays,
  layer: CompanyLayer | null,
  concepts: readonly string[],
  sends: LayerSends,
  done: (message: string) => void,
  reload: () => void,
): ReactNode {
  const shared = { sends, open: true, onDone: done };
  const closing = (way: { close: () => void }) => (open: boolean) => {
    if (!open) way.close();
  };
  if (labels.back) {
    const { n, draft } = labels.back;
    const row = layer?.labels.find((x) => x.id === draft.editing?.id) ?? draft.editing;
    return permitted(
      row !== undefined,
      <LabelDialog
        key={n}
        {...shared}
        concepts={concepts}
        editing={row}
        start={labels.back}
        onLeft={labels.offer}
        setOpen={closing(labels)}
      />,
    );
  }
  if (fields.back) {
    const { n, draft } = fields.back;
    const now = layer?.fields.find((x) => x.code === draft.editing?.code);
    const row = now ? { ...now, kind: now.kind as FieldKind } : draft.editing;
    return permitted(
      row !== undefined,
      <FieldDialog
        key={n}
        {...shared}
        editing={row}
        start={fields.back}
        onLeft={fields.offer}
        setOpen={closing(fields)}
        onStale={reload}
      />,
    );
  }
  if (aliases.back) {
    const { n, draft } = aliases.back;
    const row = layer?.aliases.find((x) => x.id === draft.editing?.id) ?? draft.editing;
    return permitted(
      row !== undefined,
      <AliasDialog
        key={n}
        {...shared}
        fields={layer ? spellingFields(layer) : []}
        editing={row}
        start={aliases.back}
        onLeft={aliases.offer}
        setOpen={closing(aliases)}
      />,
    );
  }
  if (templates.back) {
    const { n, draft } = templates.back;
    return (
      <PermittedAction action="editCompanyLayer">
        <RenameDialog
          key={n}
          {...shared}
          editing={layer?.templates.find((x) => x.id === draft.editing.id) ?? draft.editing}
          start={templates.back}
          onLeft={templates.offer}
          setOpen={closing(templates)}
        />
      </PermittedAction>
    );
  }
  return null;
}
