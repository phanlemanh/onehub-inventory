"use client";

// TRIAL of the inventory layout (2026-12-16): the open place and kind of home live in the page address (`place=`,
// `type=`), not in the grid's column filters, so the back button and a copied link keep both. The grid opens again for
// each place or kind, carrying the filters that still have a column there.
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { FieldKey, TypedColumn } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import type { ColumnFilters, GridView } from "@/components/candidate/grid-view";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import type { ListingPropertySubType } from "@/generated/ontology";

import { GEO_PARAM, placeKind, rowsOfPlace, type GeoKind, type GeoNode } from "./geo-tree";
import { QUERY_WORD } from "./query-words";
import { TYPE_ORDER, trialHidden } from "./trial-columns";

const TYPE_PARAM = "type";
/** What a place leaves behind: a top-bar search and a saved view, as the column's own links do. */
const LEFT_BEHIND = [
  QUERY_WORD.unit,
  QUERY_WORD.building,
  QUERY_WORD.subdivision,
  QUERY_WORD.view,
] as const;
const PLACE_FIELDS: readonly string[] = [
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Complex.name",
];

export interface TrialTarget {
  place: string | null;
  type: ListingPropertySubType | null;
}

export interface TrialScope extends TrialTarget {
  /** What the address asks for, whole: the grid opens anew when it changes. */
  key: string;
  kind: GeoKind | null;
  /** The kinds of home present in the place. */
  types: readonly ListingPropertySubType[];
  /** The kind of one row, as stored. */
  typeOf: ReadonlyMap<string, ListingPropertySubType>;
  inPlace: ReadonlySet<string>;
  move: (next: Partial<TrialTarget>) => void;
}

export function useTrialScope({
  on,
  tree,
  rows,
}: {
  on: boolean;
  tree: readonly GeoNode[];
  /** The page's rows, the kind of home as stored. */
  rows: readonly GridRow[];
}): TrialScope {
  const params = useSearchParams();
  const { setPick, reopened } = usePlaceChange();
  const place = on ? params.get(GEO_PARAM) : null;
  const asked = on ? params.get(TYPE_PARAM) : null;
  const typeOf = useMemo(
    () =>
      new Map(
        rows.flatMap((row) => {
          const type = TYPE_ORDER.find((t) => t === row["Unit.propertySubType"]);
          return type ? [[row.id, type] as const] : [];
        }),
      ),
    [rows],
  );
  const inPlace = useMemo(
    () => new Set(rowsOfPlace(rows, tree, place).map((row) => row.id)),
    [rows, tree, place],
  );
  const types = useMemo(() => {
    const present = new Set([...inPlace].map((id) => typeOf.get(id)));
    return TYPE_ORDER.filter((t) => present.has(t));
  }, [inPlace, typeOf]);
  // A place with one kind of home has that kind's columns by itself.
  const type = types.length === 1 ? types[0]! : (types.find((t) => t === asked) ?? null);

  const move = useCallback((next: Partial<TrialTarget>) => {
    const url = new URL(window.location.href);
    const set = (word: string, value: string | null | undefined) => {
      if (value === undefined) return;
      if (value === null) url.searchParams.delete(word);
      else url.searchParams.set(word, value);
    };
    set(GEO_PARAM, next.place);
    set(TYPE_PARAM, next.type);
    if (next.place !== undefined) for (const word of LEFT_BEHIND) url.searchParams.delete(word);
    window.history.pushState(null, "", url);
  }, []);

  useEffect(() => {
    if (!on) return;
    setPick((href) => {
      const url = new URL(href, "http://x");
      if (url.pathname !== window.location.pathname) return false;
      move({ place: url.searchParams.get(GEO_PARAM) });
      return true;
    });
    return () => setPick(null);
  }, [on, setPick, move]);

  return {
    place,
    type,
    key: scopeKey({ place, type: asked as ListingPropertySubType | null }, reopened),
    kind: placeKind(tree, place),
    types,
    typeOf,
    inPlace,
    move,
  };
}

const scopeKey = (target: TrialTarget, reopened: number): string =>
  JSON.stringify([reopened, target.place, target.type]);

/** An arrangement waiting for the grid to open on it, at the place and kind it was asked for. */
interface Waiting {
  target: TrialTarget;
  /** Null opens the grid as if for the first time. */
  view: Omit<GridView, "hidden"> | GridView | null;
}

/**
 * The arrangement the grid opens with, and the ways to ask for another. `report` takes what the grid shows now.
 */
export function useTrialView({
  scope,
  columns,
  opening,
}: {
  scope: TrialScope;
  columns: readonly TypedColumn[];
  opening: ColumnFilters;
}) {
  const { reopened } = usePlaceChange();
  const [last, setLast] = useState<{ key: string; place: string | null; view: GridView } | null>(
    null,
  );
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [turn, setTurn] = useState(0);
  const hidden = trialHidden(columns, scope.type, scope.kind);
  const fresh: GridView = { filters: {}, sort: [], grouped: false, hidden };

  function openingView(): GridView {
    if (waiting && scopeKey(waiting.target, reopened) === scope.key)
      return waiting.view ? { hidden, ...waiting.view } : fresh;
    if (last === null) return { ...fresh, filters: opening };
    if (last.key === scope.key) return last.view;
    if (JSON.parse(last.key)[0] !== reopened) return fresh;
    return {
      ...last.view,
      hidden,
      filters:
        last.place === scope.place
          ? last.view.filters
          : (Object.fromEntries(
              Object.entries(last.view.filters).filter(([field]) => !PLACE_FIELDS.includes(field)),
            ) as ColumnFilters),
    };
  }

  return {
    view: openingView(),
    /** The grid is keyed on this: it opens anew for another place, kind or asked-for arrangement. */
    openKey: `${scope.key}:${turn}`,
    report: (view: GridView) => {
      setLast({ key: scope.key, place: scope.place, view });
      if (waiting && scopeKey(waiting.target, reopened) === scope.key) setWaiting(null);
    },
    ask: (view: Waiting["view"], target?: TrialTarget) => {
      const here = JSON.parse(scope.key) as [number, string | null, ListingPropertySubType | null];
      setWaiting({ view, target: target ?? { place: here[1], type: here[2] } });
      setTurn((n) => n + 1);
      if (target) scope.move(target);
    },
  };
}

/** The place and kind the address asks for, as a saved view keeps them. */
export function targetOf(scope: TrialScope): TrialTarget {
  const [, place, type] = JSON.parse(scope.key) as [
    number,
    string | null,
    ListingPropertySubType | null,
  ];
  return { place, type };
}

/** Puts the keyboard back on a control, once it shows as chosen, after its press opened the grid anew. */
export function focusAgain(selector: string): void {
  const attempt = (left: number) =>
    requestAnimationFrame(() => {
      const found = [...document.querySelectorAll<HTMLElement>(selector)].find(
        (el) =>
          el.checkVisibility() &&
          [el.ariaSelected, el.ariaPressed, el.dataset.chosen].includes("true"),
      );
      if (found) found.focus({ preventScroll: true });
      else if (left > 0) attempt(left - 1);
    });
  attempt(10);
}

export type { FieldKey };
