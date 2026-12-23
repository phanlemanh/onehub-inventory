"use client";
// Development prototype of row DT-6 (/proto/them-can-theo-vi-tri?loi=a|b|c&record=new): the inventory screen as it is,
// with the draft's unit part drawn three ways, for the owner to choose at the scope gate. Nothing is searched on a
// server and nothing is saved; the production build answers this route «not found».
import { useState, type ReactNode } from "react";

import { RecordField } from "@/components/candidate/record-field";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { label } from "@/modules/company-config";
import { RecordStandInProvider, type RecordStandIns } from "@/modules/listings/ui";

import {
  buildingsLike,
  buildingsOf,
  projectsLike,
  unitsLike,
  unitsOf,
  type Place,
  type Way,
} from "./them-can-theo-vi-tri-data";

const SHOWN = 8;
const NEAR = 3;
const EMPTY_VALUE = "—";
const noop = () => {};

interface Row {
  key: string;
  text: string;
  sub?: string;
  value: string;
  pick: () => void;
  /** The row leads to the next step inside the list, so the list stays open (way a). */
  leads?: boolean;
}
interface Group {
  key: string;
  label: string | null;
  items: Row[];
}

interface Draft {
  text: string;
  project: string;
  building: string;
  unit: string;
  steps: boolean;
}
const START: Draft = { text: "", project: "", building: "", unit: "", steps: false };

const placeOf = (d: Draft): Place | undefined =>
  unitsOf(d.project, d.building).find((p) => p.unit === d.unit);
const fromPlace = (p: Place): Draft => ({
  text: p.code,
  project: p.project,
  building: p.building,
  unit: p.unit,
  steps: false,
});

/** The store's one suggestion block (T5), its rows with a second line for the place. */
function Suggest({
  id,
  value,
  placeholder,
  groups,
  status,
  disabled = false,
  onType,
}: {
  id: string;
  value: string;
  placeholder: string;
  groups: Group[];
  status: string | null;
  disabled?: boolean;
  onType: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const shown = groups.filter((g) => g.items.length > 0);
  return (
    <Autocomplete
      items={shown}
      mode="none"
      openOnInputClick
      value={value}
      open={open && (shown.length > 0 || status !== null)}
      onOpenChange={(next, details) => {
        if (details.reason === "item-press") return;
        setOpen(next);
      }}
      onValueChange={(next, details) => {
        if (details.reason === "escape-key" || details.reason === "item-press") return;
        onType(next);
      }}
      itemToStringValue={(row: Row) => row.value}
    >
      <AutocompleteInput id={id} placeholder={placeholder} autoComplete="off" disabled={disabled} />
      <AutocompleteContent>
        <AutocompleteStatus>{status}</AutocompleteStatus>
        <AutocompleteList>
          {(group: Group) => (
            <AutocompleteGroup key={group.key} items={group.items}>
              {group.label ? <AutocompleteGroupLabel>{group.label}</AutocompleteGroupLabel> : null}
              <AutocompleteCollection>
                {(row: Row) => (
                  <AutocompleteItem
                    key={row.key}
                    value={row}
                    onClick={() => {
                      row.pick();
                      setOpen(row.leads === true);
                    }}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span>{row.text}</span>
                      {row.sub ? (
                        <span className="text-xs text-muted-foreground">{row.sub}</span>
                      ) : null}
                    </span>
                  </AutocompleteItem>
                )}
              </AutocompleteCollection>
            </AutocompleteGroup>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}

function Line({ name, id, children }: { name: string; id: string; children: ReactNode }) {
  return (
    <RecordField label={name} mode="draft" field={id} htmlFor={id}>
      {children}
    </RecordField>
  );
}

/** Where the unit is and whether the catalog has it; a unit someone keeps says who, with two ways on. */
function PlaceLine({ draft }: { draft: Draft }) {
  const place = placeOf(draft);
  if (!draft.project && !draft.building && !draft.unit) return null;
  const inCatalog = place?.inCatalog === true;
  const told = Boolean(draft.unit);
  const parts = [draft.project, draft.building, draft.unit].map((part) => part || EMPTY_VALUE);
  return (
    <RecordField label="Vị trí" mode="draft" field="place" readOnly>
      <div className="flex flex-col gap-1.5 py-2">
        <span>{parts.join(" › ")}</span>
        {told ? (
          <span>
            <Badge variant={inCatalog ? "secondary" : "outline"}>
              {label(inCatalog ? "InCatalog" : "PendingUnit")}
            </Badge>
          </span>
        ) : null}
        {told && inCatalog && !place?.keeper ? (
          <span className="text-xs text-muted-foreground">
            Vị trí lấy từ danh mục chung nên không sửa ở đây.
          </span>
        ) : null}
        {place?.keeper ? (
          <span className="flex flex-col gap-1.5">
            <span className="text-destructive">
              {place.code} đã có tin đang mở. {place.keeper} đang giữ.
            </span>
            <span className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={noop}>
                Mở hồ sơ
              </Button>
              <Button variant="outline" size="sm" onClick={noop}>
                {label("AskListAgent")}
              </Button>
            </span>
          </span>
        ) : null}
      </div>
    </RecordField>
  );
}

const unitRow = (p: Place, pick: () => void): Row => ({
  key: `${p.project}/${p.code}`,
  text: p.code,
  sub: `${p.project} · ${p.building} · ${p.kind}`,
  value: p.code,
  pick,
});

type Set = (next: Draft) => void;

/** Project, building, unit: each lists only what the step before holds; a typed value the catalog lacks is kept. */
function Steps({ draft, set }: { draft: Draft; set: Set }) {
  const { project, building, unit } = draft;
  const to = (next: Partial<Draft>) => set({ ...draft, text: "", ...next });
  const rows = (values: string[], next: (value: string) => Partial<Draft>): Row[] =>
    values.map((v) => ({ key: v, text: v, value: v, pick: () => to(next(v)) }));
  const isProject = projectsLike("").includes(project);
  const units = unitsOf(project, building, unit);
  const asBuilding = (value: string) => ({ building: value, unit: "" });
  const asProject = (value: string) => ({ project: value, building: "", unit: "" });
  return (
    <>
      <Line name={label("Subdivision")} id="proto-project">
        <Suggest
          id="proto-project"
          value={project}
          placeholder="Gõ tên dự án"
          status={
            project && projectsLike(project).length === 0
              ? "Chưa có dự án này: lưu sẽ tạo mới"
              : null
          }
          groups={[
            {
              key: "p",
              label: null,
              items: rows(projectsLike(isProject ? "" : project), asProject),
            },
          ]}
          onType={(value) => to(asProject(value))}
        />
      </Line>
      <Line name={`${label("Building")}, dãy`} id="proto-building">
        <Suggest
          id="proto-building"
          value={building}
          disabled={!project}
          placeholder={project ? "Chọn hoặc gõ" : "Chọn dự án trước"}
          status={null}
          groups={[
            {
              key: "b",
              label: null,
              items: rows(
                buildingsOf(project, buildingsOf(project).includes(building) ? "" : building),
                asBuilding,
              ),
            },
          ]}
          onType={(value) => to(asBuilding(value))}
        />
      </Line>
      <Line name={label("Unit")} id="proto-unit">
        <Suggest
          id="proto-unit"
          value={unit}
          disabled={!project}
          placeholder={project ? "Chọn hoặc gõ số căn" : "Chọn dự án trước"}
          status={
            unit && units.length === 0
              ? `${label("Catalog")} chưa có căn này: lưu sẽ thành căn chờ khớp`
              : null
          }
          groups={[
            {
              key: "u",
              label: null,
              items: units.map((p) => ({
                key: p.code,
                text: p.unit,
                sub: p.kind,
                value: p.unit,
                pick: () => to({ unit: p.unit }),
              })),
            },
          ]}
          onType={(value) => to({ unit: value })}
        />
      </Line>
    </>
  );
}

/** The groups for a typed text: the few places first, then units, then the way to point at the place. */
function searchGroups(text: string, set: Set, leads = false): { groups: Group[]; more: boolean } {
  const units = unitsLike(text);
  const groups: Group[] = [
    {
      key: "projects",
      label: label("Subdivision"),
      items: (text.trim() ? projectsLike(text) : []).slice(0, NEAR).map((project) => ({
        key: project,
        text: project,
        value: "",
        pick: () => set({ ...START, project, steps: true }),
        leads,
      })),
    },
    {
      key: "buildings",
      label: `${label("Building")}, dãy`,
      items: buildingsLike(text)
        .slice(0, NEAR)
        .map(({ project, building }) => ({
          key: `${project}/${building}`,
          text: building,
          sub: project,
          value: "",
          pick: () => set({ ...START, project, building, steps: true }),
          leads,
        })),
    },
    {
      key: "units",
      label: label("Unit"),
      items: units.slice(0, SHOWN).map((p) => unitRow(p, () => set(fromPlace(p)))),
    },
    {
      key: "steps",
      label: null,
      items: [
        {
          key: "steps",
          text: "Chỉ vị trí: dự án, toà, căn",
          value: text,
          pick: () => set({ ...START, steps: true }),
          leads,
        },
      ],
    },
  ];
  return { groups, more: units.length > SHOWN };
}

const HINT = "Mã, dự án hoặc toà";

/** Way c: one search; the three fields appear when a place is pointed at. */
function OneSearchThreeFields({ draft, set }: { draft: Draft; set: Set }) {
  const { groups, more } = searchGroups(draft.text, set);
  return (
    <>
      <Line name={draft.steps ? "Tìm" : label("Unit")} id="proto-search">
        <Suggest
          id="proto-search"
          value={draft.text}
          placeholder={HINT}
          status={more ? "Còn nữa, gõ thêm để thu hẹp" : null}
          groups={groups}
          onType={(text) => set({ ...START, text })}
        />
      </Line>
      {draft.steps ? <Steps draft={draft} set={set} /> : null}
    </>
  );
}

/** Way a: the list itself goes from project to building to unit. */
function InsideTheList({ draft, set }: { draft: Draft; set: Set }) {
  const { project, building, unit, text } = draft;
  const within = draft.steps && !unit;
  const step =
    (next: Partial<Draft>): Row["pick"] =>
    () =>
      set({ ...START, steps: true, ...next });
  const back: Row = {
    key: "back",
    text: project ? `‹ ${building ? `${project} › ${building}` : project}` : "‹ Tìm lại",
    value: "",
    pick: building ? step({ project }) : project ? step({}) : () => set(START),
    leads: true,
  };
  const rows: Row[] = !project
    ? projectsLike(text).map((p) => ({
        key: p,
        text: p,
        value: "",
        pick: step({ project: p }),
        leads: true,
      }))
    : !building
      ? buildingsOf(project, text).map((b) => ({
          key: b,
          text: b,
          value: "",
          pick: step({ project, building: b }),
          leads: true,
        }))
      : unitsOf(project, building, text).map((p) => unitRow(p, () => set(fromPlace(p))));
  const title = !project ? label("Subdivision") : !building ? label("Building") : label("Unit");
  const search = searchGroups(text, set, true);
  return (
    <Line name={label("Unit")} id="proto-search">
      <Suggest
        id="proto-search"
        value={text}
        placeholder={HINT}
        status={!within && search.more ? "Còn nữa, gõ thêm để thu hẹp" : null}
        groups={
          within
            ? [
                { key: "back", label: null, items: [back] },
                { key: "rows", label: title, items: rows },
              ]
            : search.groups
        }
        onType={(next) => set(within ? { ...draft, text: next } : { ...START, text: next })}
      />
    </Line>
  );
}

function DraftUnitPrototype({ way }: { way: Way }) {
  const [draft, set] = useState<Draft>(START);
  return (
    <div data-stand-in="draft-unit" data-way={way} className="flex flex-col gap-2">
      {way === "a" ? <InsideTheList draft={draft} set={set} /> : null}
      {way === "b" ? <Steps draft={draft} set={set} /> : null}
      {way === "c" ? <OneSearchThreeFields draft={draft} set={set} /> : null}
      <PlaceLine draft={draft} />
    </div>
  );
}

/** The inventory with the draft's unit part drawn the way the address names. */
export function ThemCanTheoViTriShowcase({ way, children }: { way: Way; children: ReactNode }) {
  const value: RecordStandIns = {
    draftParts: { "draft-unit": () => <DraftUnitPrototype way={way} /> },
  };
  return <RecordStandInProvider value={value}>{children}</RecordStandInProvider>;
}
