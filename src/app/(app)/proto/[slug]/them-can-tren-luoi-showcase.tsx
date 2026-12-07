"use client";

// Clickable prototype of roadmap row 12b (them-can-tren-luoi) for its scope gate: the inventory grid with an add row
// under the last building group, Enter to add, a paste preview, the overflow line of row 5 and the phone list. Stand-in
// data only, no server. `?state=` opens one row of the design doc's state table, `?vai=` the role.
import { useMemo, useRef, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { typedColumn, type TypedColumn } from "@/components/candidate/column-kind";
import {
  DataRegion,
  openDraftAddress,
  openRecordAddress,
  type GridRow,
  type RecordView,
  type RegionStatus,
} from "@/components/candidate/data-region";
import { RecordField } from "@/components/candidate/record-field";
import { TypedCell } from "@/components/candidate/typed-cell";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { label } from "@/modules/company-config";

import { AddRow, type RowMessage } from "./them-can-tren-luoi-add-row";
import {
  AGENTS,
  CATALOG,
  COPY,
  INITIAL_ROWS,
  lookup,
  ROLES,
  STATES,
  rowOf,
  samplePaste,
  type CatalogUnit,
  type ProtoRole,
  type ProtoState,
} from "./them-can-tren-luoi-data";
import { OverflowPreview, PasteAddPreview } from "./them-can-tren-luoi-paste";

const FIELDS = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Listing.standardStatus",
  "Listing.listPrice",
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  "Listing.lastConfirmedAt",
] as const;

const HEADER: Record<(typeof FIELDS)[number], Parameters<typeof label>[0]> = {
  "Listing.unitNumber": "Unit",
  "Listing.buildingName": "Building",
  "Listing.subdivisionName": "Subdivision",
  "Listing.standardStatus": "StandardStatus",
  "Listing.listPrice": "ListPrice",
  "Unit.livingArea": "LivingArea",
  "Unit.bedroomsTotal": "BedroomsTotal",
  "Listing.lastConfirmedAt": "LastConfirmedAt",
};

const COLUMNS: TypedColumn[] = FIELDS.map((field) =>
  typedColumn({ field, header: label(HEADER[field]) }),
);

const STATUS_OF: Partial<Record<ProtoState, RegionStatus>> = { loading: "loading", error: "error" };

const unitOf = (code: string): CatalogUnit => CATALOG.find((u) => u.code === code)!;

/** What a state opens with: the rows, the add row's typed code and message, the dialog. */
function openingOf(state: ProtoState) {
  const justAdded = [rowOf(unitOf("S1.02-0805"), 9, true)];
  const applied = ["S1.01-0805", "S1.02-0805", "S1.02-1206"].map((c, i) =>
    rowOf(unitOf(c), 20 + i, true),
  );
  return {
    rows:
      state === "empty"
        ? []
        : state === "vua-them"
          ? [...INITIAL_ROWS, ...justAdded]
          : state === "da-ap"
            ? [...INITIAL_ROWS, ...applied]
            : [...INITIAL_ROWS],
    added: new Set(
      state === "vua-them"
        ? justAdded.map((r) => r.id)
        : state === "da-ap"
          ? applied.map((r) => r.id)
          : [],
    ),
    code: (
      {
        "dang-go": "S1.02-0805",
        "nhieu-toa": "1206",
        "da-co-tin": "S1.01-0507",
        loi: "S1.02-0805",
      } as Partial<Record<ProtoState, string>>
    )[state],
    open: state === "dang-go" || state === "nhieu-toa",
    message: (state === "vua-them"
      ? { kind: "added", code: "S1.02-0805", hidden: false }
      : state === "da-co-tin"
        ? { kind: "listed", code: "S1.01-0507", rowId: "tin-mau-S1.01-0507" }
        : state === "loi"
          ? { kind: "failed" }
          : null) satisfies RowMessage,
    paste: state === "xem-truoc-dan" ? samplePaste() : null,
  };
}

function StatePicker({
  state,
  role,
  onPaste,
}: {
  state: ProtoState;
  role: ProtoRole;
  /** Opens the paste preview with the sample block, for a reviewer with no sheet at hand. */
  onPaste?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const go = (next: { state?: string; vai?: string }) =>
    router.replace(`${pathname}?state=${next.state ?? state}&vai=${next.vai ?? role}`);
  const roleWord: Record<ProtoRole, string> = {
    "dau-chu": label("ListAgent"),
    "truong-nhom": label("TeamLead"),
    "dau-khach": label("BuyerAgent"),
  };
  return (
    <div
      data-slot="proto-picker"
      // Floats over the page, out of its layout, so the grid keeps the height the real screen gives it.
      className="fixed right-3 bottom-3 left-3 z-40 flex flex-wrap md:right-auto md:left-20 md:w-max items-center gap-x-4 gap-y-2 rounded-lg border border-dashed bg-background px-3 py-2 text-sm text-muted-foreground shadow-sm"
    >
      <span className="font-medium text-foreground">{COPY.picker}</span>
      <span className="flex items-center gap-2">
        {COPY.pickerState}
        <Select
          value={state}
          onValueChange={(v) => v && go({ state: String(v) })}
          items={STATES.map((s) => ({ value: s, label: s }))}
        >
          <SelectTrigger size="sm" aria-label={COPY.pickerState}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
      <span className="flex items-center gap-2">
        {COPY.pickerRole}
        <Select
          value={role}
          onValueChange={(v) => v && go({ vai: String(v) })}
          items={ROLES.map((r) => ({ value: r, label: roleWord[r] }))}
        >
          <SelectTrigger size="sm" aria-label={COPY.pickerRole}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {roleWord[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </span>
      {onPaste ? (
        <Button variant="outline" size="sm" onClick={onPaste}>
          {COPY.pickerPaste}
        </Button>
      ) : null}
      <span>{COPY.pickerNote}</span>
    </div>
  );
}

/** The draft of row 12 in the record panel, with the typed code filled in (state khong-co). */
function draftView(code: string, needsKeeper: boolean): RecordView {
  return {
    title: label("NewListing"),
    badge: label("DraftBadge"),
    mode: "draft",
    body: (
      <div data-slot="listing-record" data-record-mode="draft" className="flex flex-col gap-4">
        <span data-slot="record-status">
          <TypedCell kind="status" value="Incomplete" />
        </span>
        <RecordField
          label={label("Unit")}
          mode="draft"
          field="Listing.unitNumber"
          htmlFor="them-can-ma-nhap"
          error={code && lookup(code).units.length === 0 ? COPY.notInCatalog(code) : null}
        >
          <Input id="them-can-ma-nhap" defaultValue={code} autoComplete="off" />
        </RecordField>
        <div>
          <Button variant="outline" size="sm">
            {COPY.byHand()}
          </Button>
        </div>
        {needsKeeper ? (
          <RecordField label={label("ListAgent")} mode="draft" htmlFor="them-can-giu">
            <Select items={AGENTS.map((a) => ({ value: a, label: a }))}>
              <SelectTrigger id="them-can-giu">
                <SelectValue placeholder={COPY.keeperPlaceholder()} />
              </SelectTrigger>
              <SelectContent>
                {AGENTS.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </RecordField>
        ) : null}
      </div>
    ),
    footer: (
      <div data-slot="record-footer" className="flex flex-col gap-2 border-t bg-background p-4">
        <Button size="lg" className="w-full" onClick={() => toast(COPY.draftSaveStandIn)}>
          {label("CreateListing")}
        </Button>
      </div>
    ),
  };
}

function readView(row: GridRow): RecordView {
  return {
    title: `${label("Unit")} ${String(row["Listing.unitNumber"] ?? "")}`,
    body: (
      <div className="flex flex-col gap-2">
        <TypedCell kind="status" value={row["Listing.standardStatus"] ?? null} />
        {(["Listing.buildingName", "Listing.subdivisionName", "Unit.livingArea"] as const).map(
          (f) => (
            <RecordField key={f} label={label(HEADER[f])} mode="read" field={f}>
              <TypedCell kind={COLUMNS.find((c) => c.field === f)!.kind} value={row[f] ?? null} />
            </RecordField>
          ),
        )}
      </div>
    ),
  };
}

function PhoneCard({ row }: { row: GridRow }) {
  return (
    <span className="flex w-full flex-col gap-1 text-sm">
      <span className="flex items-center justify-between gap-3">
        <span className="font-medium">{String(row["Listing.unitNumber"] ?? "")}</span>
        <TypedCell kind="status" value={row["Listing.standardStatus"] ?? null} />
      </span>
      <span className="flex items-center justify-between gap-3 text-muted-foreground">
        <span>
          {String(row["Listing.buildingName"] ?? "")} ·{" "}
          {String(row["Listing.subdivisionName"] ?? "")}
        </span>
        <span className="tabular-nums text-foreground">
          <TypedCell kind="money" value={row["Listing.listPrice"] ?? null} />
        </span>
      </span>
    </span>
  );
}

export function ThemCanTrenLuoiShowcase({ state, role }: { state: ProtoState; role: ProtoRole }) {
  const [opening] = useState(() => openingOf(state));
  const [rows, setRows] = useState<readonly GridRow[]>(opening.rows);
  const [added, setAdded] = useState<ReadonlySet<string>>(opening.added);
  const [draftCode, setDraftCode] = useState(state === "khong-co" ? "S9.09-9999" : "");
  const [paste, setPaste] = useState<string | null>(opening.paste);
  const [overflow, setOverflow] = useState(state === "tran-day");
  const regionRef = useRef<HTMLDivElement>(null);
  const phone = usePhoneLayout();
  const canAdd = role !== "dau-khach";
  const lead = role === "truong-nhom";
  const status = STATUS_OF[state] ?? "ready";
  const filtered = state === "no-results";

  const addRows = (units: readonly CatalogUnit[]) => {
    const fresh = units.map((u, i) => rowOf(u, rows.length + i, true));
    setRows((all) => [...all, ...fresh]);
    setAdded(new Set(fresh.map((r) => r.id)));
    return fresh;
  };

  const applied = (fresh: readonly GridRow[]) => {
    toast.success(COPY.appliedToast(fresh.length), {
      duration: state === "da-ap" ? Number.POSITIVE_INFINITY : undefined,
      action: {
        label: COPY.undo,
        onClick: () => {
          const gone = new Set(fresh.map((r) => r.id));
          setRows((all) => all.filter((r) => !gone.has(r.id)));
          setAdded(new Set());
          toast(COPY.undone(fresh.length));
        },
      },
    });
  };

  useEffect(() => {
    if (state === "khong-co") openDraftAddress();
    if (state === "da-ap") applied(rows.filter((r) => added.has(r.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the state opens
  }, []);

  const record = useMemo(
    () => ({
      render: readView,
      draft: canAdd ? () => draftView(draftCode, lead) : undefined,
    }),
    [canAdd, draftCode, lead],
  );

  return (
    <div className="flex flex-col gap-4">
      <StatePicker
        state={state}
        role={role}
        onPaste={
          canAdd && phone === false && status === "ready"
            ? () => setPaste(samplePaste())
            : undefined
        }
      />
      <PageHeader
        title={COPY.title()}
        action={
          canAdd ? (
            <Button size="sm" data-slot="create-listing" onClick={() => openDraftAddress()}>
              {label("CreateListing")}
            </Button>
          ) : undefined
        }
      />
      <div ref={regionRef}>
        <DataRegion
          title={COPY.title()}
          columns={COLUMNS}
          rows={rows}
          status={status}
          onRetry={() => undefined}
          emptyWhy={canAdd ? COPY.emptyWhy() : undefined}
          groupBy="Listing.buildingName"
          initialView={{
            filters: filtered ? { "Listing.subdivisionName": "Ocean Park 9" } : {},
            sort: [],
            grouped: true,
            hidden: [],
          }}
          record={record}
          cellMark={(row, field) =>
            // Stand-in for the design's one background flash (DataRegion has no row tint): a dot after the code.
            field === "Listing.unitNumber" && added.has(row.id) ? (
              <span data-state="vua-them" className="inline-flex items-center">
                <span aria-hidden="true" className="size-2 rounded-full bg-success" />
                <span className="sr-only">{COPY.justAdded}</span>
              </span>
            ) : null
          }
          phoneList={{
            card: (row) => <PhoneCard row={row} />,
            label: (row) => `${label("Unit")} ${String(row["Listing.unitNumber"] ?? "")}`,
          }}
        />
      </div>
      {canAdd && phone === false && status === "ready" ? (
        <AddRow
          regionRef={regionRef}
          rows={rows}
          initialCode={opening.code}
          initialOpen={opening.open}
          initialMessage={opening.message}
          focus={["dang-go", "nhieu-toa", "vua-them", "da-co-tin", "loi", "dong-trong"].includes(
            state,
          )}
          failOnce={state === "loi"}
          filtered={filtered}
          viaDraft={lead}
          onAdd={(u) => addRows([u])}
          onDraft={(code) => {
            setDraftCode(code);
            openDraftAddress();
          }}
          onOpenRecord={(id) => openRecordAddress(id)}
          onPaste={(text) => setPaste(text)}
        />
      ) : null}
      {paste !== null ? (
        <PasteAddPreview
          text={paste}
          rows={rows}
          needsKeeper={lead}
          onClose={() => setPaste(null)}
          onApply={(units) => {
            setPaste(null);
            applied(addRows(units));
          }}
        />
      ) : null}
      {overflow ? (
        <OverflowPreview rows={rows.slice(-2)} onClose={() => setOverflow(false)} />
      ) : null}
    </div>
  );
}
