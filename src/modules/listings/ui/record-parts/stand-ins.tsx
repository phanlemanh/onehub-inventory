"use client";
// Where the development showcase /proto/ho-so-can puts stand-ins into the unit record's slots (VP10 slice 2), so the
// browser checks see every slot filled before the rows that own them are built. Product code never provides this:
// without a provider every slot is the row's own file. The stand-ins themselves live under the proto route only, which
// the production build answers «not found».
import { createContext, useContext, type ComponentType, type ReactNode } from "react";

import type { RecordAction, RecordPartProps } from "./types";

/** Stand-ins by slot; a slot left out keeps its own file. */
export interface RecordStandIns {
  parts?: Partial<Record<string, ComponentType<RecordPartProps>>>;
  ready?: (props: RecordPartProps) => RecordAction | null;
  confirm?: (props: RecordPartProps) => RecordAction | null;
  more?: (props: RecordPartProps) => readonly RecordAction[];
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
