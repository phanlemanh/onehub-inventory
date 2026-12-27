"use client";

// The unit record beside a list that has no grid (row hom-nay-dung-khung-chung): the record of the inventory with its parts,
// its edits, its call mode and its foot, in the one record frame of the app (decision 0024). The page reads the units the
// list may open as it reads them for the inventory; the screen keeps its list and hears of every call saved.
import { useRouter } from "next/navigation";
import {
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";

import { draftHref, type GridRow } from "@/components/candidate/data-region";
import {
  ListRecord,
  type ListRecordDoor,
  type ListRecordInstead,
} from "@/components/candidate/list-record";
import type { Listing } from "@/generated/ontology";

import type { ListingSaveDoor } from "../save-door";

import type { AskWords } from "./ask-copy";
import type { CellEditLabels } from "./cell-edit-copy";
import { httpSaveDoor } from "./http-save-door";
import type { InventoryHeaders } from "./inventory-rows";
import { DetailsEditProvider, type DetailsEditApi } from "./listing-details-edit";
import { listingRecord, type FullRecordInput } from "./listing-record";
import { samplePhotoSource } from "./photos/sample-source";
import { PhotoSourceProvider } from "./photos/source";
import { callModeNow, enterCallMode } from "./record-parts/call-mode-store";
import { CallSavedContext, type OnCallSaved } from "./record-parts/call-saved";
import type { LastCalls } from "./record-parts/last-calls";
import { recordInputFor } from "./sample-record";
import { useRecordEdit } from "./use-record-edit";

/** The units a list may open, read by the page as it reads them for the inventory. */
export interface ListRecordUnits {
  rows: readonly GridRow[];
  listings: readonly Listing[];
  headers: InventoryHeaders;
  fullRecord: FullRecordInput;
  /** Words of the record's own editors. */
  editLabels: CellEditLabels;
  /** Words of the ask and report buttons in the record. */
  askWords: AskWords;
  /** The company's real listings: their photos and history are read from the server. */
  live: boolean;
  /** Listings this person may not move to Active. */
  noActivate?: readonly string[];
}

/** How the screen moves the record beside its list. */
export interface ListingRecordDoor {
  /** Whether a call of this unit can be recorded in its record; false where the page read no record of it. */
  records: (id: string) => boolean;
  /** Opens the unit's record in its call mode. A call already being recorded there keeps its words and takes the focus. */
  call: (id: string) => void;
  ask: ListRecordDoor["ask"];
  close: ListRecordDoor["close"];
  focus: ListRecordDoor["focus"];
}

interface ListPart {
  /** The units in the order the list shows them. */
  ids: readonly string[];
  /** Gives the focus back when the record closes; false when the row has nothing to take it. */
  returnFocus?: (id: string) => boolean;
  /** Something else of a unit in the same frame, in place of its record. */
  instead?: ListRecordInstead;
  children: ReactNode;
}

interface RecordPart {
  /** The save door of the record and of its calls; the one over HTTP unless a test gives another. */
  saveDoor?: ListingSaveDoor;
  /** The calls sent from this page: the screen's own sheet and the record answer to one line of them. */
  calls: LastCalls;
  onCallSaved: OnCallSaved;
}

/** Where a unit is added: «Add another unit» in a record's menu goes there, as a list beside a record drafts none. */
const ADD_AT = draftHref("/inventory", "");

const CALL_RESULTS = '[data-slot="record-panel"] [data-slot="call-result"]';
const callResults = () => document.querySelector<HTMLElement>(CALL_RESULTS);

/** A call is saved over the version the page read, so a record without one takes none. */
const holdsCallOf = (units: ListRecordUnits, id: string): boolean =>
  units.rows.some((row) => row.id === id) &&
  (units.fullRecord.records[id]?.listings ?? []).some(
    (listing) => listing.id === id && listing.version !== undefined,
  );

export function ListingListRecord({
  units,
  door,
  saveDoor,
  calls,
  onCallSaved,
  ...list
}: ListPart &
  RecordPart & {
    /** Absent where the page read none: no record opens, and the frame still takes what stands in its place. */
    units?: ListRecordUnits;
    door?: Ref<ListingRecordDoor>;
  }) {
  const frame = useRef<ListRecordDoor>(null);
  // A later reading may fail to bring the records: those the page had stay, and with them what is typed in the open one.
  const [held, setHeld] = useState(units);
  if (units !== undefined && units !== held) setHeld(units);
  const read = units ?? held;
  useImperativeHandle(
    door,
    () => ({
      records: (id) => read !== undefined && holdsCallOf(read, id),
      call: (id) => {
        const recording = callModeNow() === id ? callResults() : null;
        if (recording) return recording.focus();
        frame.current?.open(id, { before: () => enterCallMode(id), focus: callResults });
      },
      ask: (go) => (frame.current ? frame.current.ask(go) : go()),
      close: () => frame.current?.close(),
      focus: () => frame.current?.focus(),
    }),
    [read],
  );
  if (read === undefined) return <ListRecord {...list} door={frame} render={() => null} />;
  return <UnitRecords {...list} {...{ units: read, frame, saveDoor, calls, onCallSaved }} />;
}

/** The list with the records of its units: what the inventory puts around its grid stands around the list here. */
function UnitRecords({
  units,
  frame,
  saveDoor,
  calls,
  onCallSaved,
  ...list
}: ListPart & RecordPart & { units: ListRecordUnits; frame: Ref<ListRecordDoor> }) {
  const router = useRouter();
  const { live } = units;
  const save = useMemo(() => saveDoor ?? httpSaveDoor(), [saveDoor]);
  const [photos] = useState(() => (live ? null : samplePhotoSource()));
  const { edit, api } = useRecordEdit({
    rows: units.rows,
    listings: units.listings,
    headers: units.headers,
    labels: units.editLabels,
    door: save,
    ...(units.noActivate ? { noActivate: units.noActivate } : {}),
    fullRecord: units.fullRecord,
    calls,
  });
  const told = useMemo<DetailsEditApi | null>(
    () =>
      api && {
        ...api,
        write: async (id, change, ...rest) => {
          const out = await api.write(id, change, ...rest);
          // An edit may take its unit off the list, or bring another one: the page is read again. A call says by itself what
          // it does to the list, and the sample company, made anew at each read, would forget both.
          if (live && out === "saved" && change.field !== "call") router.refresh();
          return out;
        },
      },
    [api, live, router],
  );
  const add = useCallback(() => router.replace(ADD_AT), [router]);
  const rows = useMemo(() => new Map(edit.rows.map((row) => [row.id, row])), [edit.rows]);
  const record = useMemo(
    () =>
      listingRecord(units.headers, recordInputFor(units.fullRecord, units.live), units.askWords),
    [units],
  );
  return (
    <PhotoSourceProvider source={photos}>
      <DetailsEditProvider api={told}>
        <CallSavedContext.Provider value={onCallSaved}>
          {edit.dialogs}
          <ListRecord
            {...list}
            door={frame}
            onDraft={add}
            render={(id) => {
              const row = rows.get(id);
              return row === undefined ? null : record.render(row);
            }}
          />
        </CallSavedContext.Provider>
      </DetailsEditProvider>
    </PhotoSourceProvider>
  );
}
