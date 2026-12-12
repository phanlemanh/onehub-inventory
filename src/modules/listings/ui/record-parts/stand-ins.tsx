"use client";
// Where the development showcase /proto/ho-so-can puts stand-ins into the unit record's slots (VP10 slice 2), so the
// browser checks see every slot filled before the rows that own them are built. Product code never provides this:
// without a provider every slot is the row's own file. The stand-ins themselves live under the proto route only, which
// the production build answers «not found».
import { createContext, useContext, type ComponentType, type ReactNode } from "react";

import type { DraftPartProps, RecordAction, RecordPartProps } from "./types";

/** Stand-ins by slot; a slot left out keeps its own file. */
export interface RecordStandIns {
  parts?: Partial<Record<string, ComponentType<RecordPartProps>>>;
  /** The draft slots of a new record (VP10-4): draft-unit, draft-offer, record-reuse. */
  draftParts?: Partial<Record<string, ComponentType<DraftPartProps>>>;
  /** The draft's save button (draft-save); with it the showcase's head offers the add button. */
  draftSave?: (props: DraftPartProps) => RecordAction | null;
  ready?: (props: RecordPartProps) => RecordAction | null;
  confirm?: (props: RecordPartProps) => RecordAction | null;
  more?: (props: RecordPartProps) => readonly RecordAction[];
  /**
   * A change a reference question puts to the owner (design/references/ho-so-can.json), tried on the showcase only:
   * `keyFacts`, the area and the bedrooms beside the asking price; `foldable`, a section's title folds its section.
   */
  trial?: RecordTrial;
}

/** The changes the showcase can try; none is in the product until the owner keeps it. */
export interface RecordTrial {
  keyFacts?: boolean;
  foldable?: boolean;
}

const StandInContext = createContext<RecordStandIns>({});

export function RecordStandInProvider({
  value,
  children,
}: {
  value: RecordStandIns;
  children: ReactNode;
}) {
  return <StandInContext.Provider value={value}>{children}</StandInContext.Provider>;
}

/** The stand-ins in force; empty outside the showcase. */
export function useRecordStandIns(): RecordStandIns {
  return useContext(StandInContext);
}
