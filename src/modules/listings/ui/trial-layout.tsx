"use client";

// TRIAL of the inventory layout (2026-12-16): the kinds of home as tabs, the statuses with the three rare ones behind
// «Khác», the saved views in one menu, and the place picker of the phone's filter sheet.
import { BookmarkPlusIcon, CheckIcon, ChevronDownIcon, LayersIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { sameView, STATUS_ORDER, type GridView } from "@/components/candidate/grid-view";
import { useInPhoneToolbar } from "@/components/candidate/phone-list";
import { TouchTarget } from "@/components/candidate/touch-target";
import { notifyResult } from "@/components/templates/notify";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ListingPropertySubType, ListingStandardStatus } from "@/generated/ontology";
import { statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";

import type { GeoNode } from "./geo-tree";
import { PhoneSquare } from "./save-view-buttons";
import { savedViewCopy, type SavedViewLabels } from "./saved-view-copy";
import type { LitStatus } from "./status-strip";
import { typeLabel } from "./trial-columns";
import type { TrialTarget } from "./use-trial-scope";
import { ViewNameDialog } from "./view-name-dialog";
import { TOOLBAR_LABEL } from "./views-button";

const COPY = {
  all: "Tất cả",
  everyStatus: "Mọi trạng thái",
  other: "Khác",
  standard: "Mặc định",
  trialOnly: "Bản thử: góc nhìn mất khi tải lại trang.",
} as const;

const ALL = "all";

/** One tab per kind of home in the open place, each with how many units the filters leave there. */
export function TypeTabs({
  types,
  type,
  counts,
  onPick,
}: {
  types: readonly ListingPropertySubType[];
  type: ListingPropertySubType | null;
  counts: ReadonlyMap<ListingPropertySubType | null, number>;
  onPick: (type: ListingPropertySubType | null) => void;
}) {
  const tabs = types.length > 1 ? [null, ...types] : types;
  // The row scrolls sideways on a phone: the chosen tab is brought into sight, the first ones need no move.
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (type === null) return;
    const chosen = list.current?.querySelector(`[data-type-tab="${type}"]`);
    if (chosen?.checkVisibility()) chosen.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [type]);
  return (
    <Tabs
      value={type ?? ALL}
      onValueChange={(value) => onPick(value === ALL ? null : (value as ListingPropertySubType))}
    >
      <TabsList ref={list} aria-label={label("PropertySubType")}>
        {tabs.map((t) => (
          <TabsTrigger key={t ?? ALL} value={t ?? ALL} data-type-tab={t ?? ALL}>
            <span className="px-1">{t ? typeLabel(t) : COPY.all}</span>
            <Badge variant="secondary" size="sm">
              <span className="tabular-nums">{counts.get(t) ?? 0}</span>
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

const EVERYDAY: readonly ListingStandardStatus[] = ["Active", "Pending", "Incomplete"];

/** The chip a status is picked from: its own, or «Khác» for the rare ones. */
export function chipOf(status: ListingStandardStatus | null): string {
  return status === null ? ALL : EVERYDAY.includes(status) ? status : "other";
}

/** The status chips: the three a day's work needs, the others behind «Khác». */
export function TrialStatusStrip({
  lit,
  onPick,
}: {
  lit: LitStatus;
  onPick: (status: ListingStandardStatus | null) => void;
}) {
  const others = STATUS_ORDER.filter((s) => !EVERYDAY.includes(s));
  const other = others.find((s) => s === lit);
  const chips: { status: ListingStandardStatus | null; words: string }[] = [
    { status: null, words: COPY.everyStatus },
    ...EVERYDAY.map((status) => ({ status, words: statusLabel(status) })),
  ];
  return (
    <div
      role="group"
      aria-label={label("StandardStatus")}
      data-slot="status-strip"
      className="flex items-center gap-1 overflow-x-auto max-md:-my-2 max-md:py-2"
    >
      {chips.map(({ status, words }) => (
        <TouchTarget key={status ?? ALL} spill>
          <Button
            variant={lit === status ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={lit === status}
            data-status={status ?? ALL}
            onClick={() => onPick(status)}
          >
            {words}
          </Button>
        </TouchTarget>
      ))}
      <DropdownMenu>
        <TouchTarget spill>
          <DropdownMenuTrigger
            render={
              <Button
                variant={other ? "secondary" : "ghost"}
                size="sm"
                data-status="other"
                data-chosen={other !== undefined}
                aria-label={other ? `${COPY.other}: ${statusLabel(other)}` : COPY.other}
              />
            }
          >
            {other ? statusLabel(other) : COPY.other}
            <ChevronDownIcon aria-hidden="true" />
          </DropdownMenuTrigger>
        </TouchTarget>
        <DropdownMenuContent align="start">
          <DropdownMenuRadioGroup
            value={other ?? ""}
            onValueChange={(value) => onPick(value as ListingStandardStatus)}
          >
            {others.map((status) => (
              <DropdownMenuRadioItem key={status} value={status}>
                {statusLabel(status)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** A view of the trial: kept in memory only. Without `hidden` it opens on the columns of its kind of home. */
export interface TrialSavedView {
  name: string;
  target: TrialTarget;
  view: Omit<GridView, "hidden"> | GridView;
}

/** The views and the open one's name: kept outside the grid, which is drawn anew for each place, kind and view. */
export interface TrialViewsState {
  views: readonly TrialSavedView[];
  open: string | null;
}

const NOTHING: TrialTarget = { place: null, type: null };

/** Two views to start from, so the menu is not empty. */
function firstTrialViews(): TrialSavedView[] {
  return [
    {
      name: "Đang bán dưới 5 tỷ",
      target: NOTHING,
      view: {
        filters: { "Listing.standardStatus": ["Active"], "Listing.listPrice": "<5" },
        sort: [{ field: "Listing.listPrice", direction: "asc" }],
        grouped: false,
      },
    },
    {
      name: "Biệt thự lô góc",
      target: { place: null, type: "Single Family Residence" },
      view: {
        filters: { "Listing.lotPosition": [label("LotCorner")] },
        sort: [],
        grouped: false,
      },
    },
  ];
}

export function firstTrialState(): TrialViewsState {
  return { views: firstTrialViews(), open: null };
}

/** The views menu: the open view's name on the button, the list, and a way to keep what the grid shows now. */
export function TrialViews({
  labels,
  current,
  target,
  state,
  onState,
  onOpen,
}: {
  labels: SavedViewLabels;
  state: TrialViewsState;
  onState: (state: TrialViewsState) => void;
  current: GridView | null;
  target: TrialTarget;
  onOpen: (view: TrialSavedView | null) => void;
}) {
  const { views, open } = state;
  const [naming, setNaming] = useState(false);
  const inToolbar = useInPhoneToolbar();
  const copy = savedViewCopy(labels);
  const opened = views.find((v) => v.name === open);
  const changed =
    opened !== undefined &&
    current !== null &&
    (JSON.stringify(opened.target) !== JSON.stringify(target) ||
      !sameView(current, { ...opened.view, hidden: current.hidden }));
  const name = opened?.name ?? COPY.standard;
  return (
    <>
      <DropdownMenu>
        <PhoneSquare>
          <DropdownMenuTrigger
            render={
              <Button
                variant={inToolbar ? "ghost" : "outline"}
                size={inToolbar ? "icon-lg" : "sm"}
                data-slot="views-button"
                aria-label={inToolbar ? `${labels.view}: ${name}` : undefined}
                title={`${labels.view}: ${name}`}
              />
            }
          >
            <LayersIcon aria-hidden="true" />
            {inToolbar ? null : (
              <>
                <span className={TOOLBAR_LABEL}>
                  {labels.view}: {name}
                  {changed ? ` (${copy.changed})` : ""}
                </span>
                <ChevronDownIcon aria-hidden="true" />
              </>
            )}
          </DropdownMenuTrigger>
        </PhoneSquare>
        <DropdownMenuContent align="end" className="min-w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{copy.mine}</DropdownMenuLabel>
            {[null, ...views].map((v) => (
              <DropdownMenuItem
                key={v?.name ?? ""}
                onClick={() => {
                  onState({ views, open: v?.name ?? null });
                  onOpen(v);
                }}
              >
                <span className="flex-1 truncate">{v?.name ?? COPY.standard}</span>
                {(v?.name ?? null) === open ? <CheckIcon aria-hidden="true" /> : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setNaming(true)}>
            <BookmarkPlusIcon aria-hidden="true" />
            {labels.saveAsNew}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewNameDialog
        open={naming}
        onOpenChange={setNaming}
        copy={copy}
        title={labels.saveAsNew}
        description={`${copy.saveDescription} ${COPY.trialOnly}`}
        taken={[COPY.standard, ...views.map((v) => v.name)]}
        send={(typed) =>
          Promise.resolve({
            ok: true,
            view: {
              id: typed,
              screen: "inventory",
              name: typed,
              view: { filters: {}, sort: [], grouped: false, hidden: [] },
            },
          })
        }
        onDone={({ view }) => {
          if (current === null) return;
          onState({
            views: [...views, { name: view.name, target, view: current }],
            open: view.name,
          });
          notifyResult({ message: copy.saved(view.name) });
        }}
      />
    </>
  );
}

/** The place and the kind of home at the head of the phone's filter sheet: the left column is behind the menu there. */
export function PhoneScope({
  tree,
  place,
  types,
  type,
  counts,
  onPlace,
  onType,
}: {
  tree: readonly GeoNode[];
  place: string | null;
  types: readonly ListingPropertySubType[];
  type: ListingPropertySubType | null;
  counts: ReadonlyMap<ListingPropertySubType | null, number>;
  onPlace: (place: string | null) => void;
  onType: (type: ListingPropertySubType | null) => void;
}) {
  const listed = [
    { value: ALL, label: `${COPY.all} ${label("Listing").toLocaleLowerCase("vi")}` },
    ...tree.flatMap((project) => [
      { value: project.key, label: project.name },
      ...project.children
        .filter((c) => c.kind === "complex")
        .map((c) => ({ value: c.key, label: `${project.name} › ${c.name}` })),
    ]),
  ];
  // A building is opened from the menu's column; the list names it only while it is the open place.
  const items =
    place === null || listed.some((item) => item.value === place)
      ? listed
      : [...listed, { value: place, label: place.split("›").filter(Boolean).join(" › ") }];
  return (
    <div data-slot="phone-scope" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 [&_button]:h-11! [&_button]:w-full">
        <span className="text-xs text-muted-foreground">
          {label("Subdivision")}, {label("Complex").toLocaleLowerCase("vi")}
        </span>
        <Select
          items={items}
          value={place ?? ALL}
          onValueChange={(value) => onPlace(value === ALL || value === null ? null : value)}
        >
          <SelectTrigger aria-label={label("Subdivision")}>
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
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{label("PropertySubType")}</span>
        <div className="flex flex-wrap gap-2 [&>button]:h-11">
          {(types.length > 1 ? [null, ...types] : types).map((t) => (
            <Button
              key={t ?? ALL}
              variant={type === t ? "secondary" : "outline"}
              aria-pressed={type === t}
              onClick={() => onType(t)}
            >
              {t ? typeLabel(t) : COPY.all}
              <span className="text-muted-foreground tabular-nums">{counts.get(t) ?? 0}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
