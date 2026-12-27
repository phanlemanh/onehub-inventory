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
  /** The brokerage they are of. */
  companyId: string;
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
  /**
   * Closes the record once a call recorded in it is saved. In its call mode it held nothing else; under a phone's sheet it is
   * the record as it was, and what is typed there is asked about first.
   */
  finish: () => void;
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

/** The units of a new reading, and those of the readings before that it no longer lists. */
function withEarlier(next: ListRecordUnits, before: ListRecordUnits): ListRecordUnits {
  if (next.companyId !== before.companyId) return next;
  const listed = new Set(next.rows.map((row) => row.id));
  const rows = before.rows.filter((row) => !listed.has(row.id));
  if (rows.length === 0) return next;
  const left = new Set(rows.map((row) => row.id));
  return {
    ...next,
    rows: [...next.rows, ...rows],
    listings: [...next.listings, ...before.listings.filter((l) => left.has(l.id))],
    fullRecord: {
      ...next.fullRecord,
      records: { ...before.fullRecord.records, ...next.fullRecord.records },
      keepers: { ...before.fullRecord.keepers, ...next.fullRecord.keepers },
      sent: [...new Set([...(next.fullRecord.sent ?? []), ...(before.fullRecord.sent ?? [])])],
    },
    noActivate: [
      ...(next.noActivate ?? []),
      ...(before.noActivate ?? []).filter((id) => left.has(id)),
    ],
  };
}

/**
 * What the page has read of its units so far. A record in use never closes by a reading, and what is typed in it stays: a
 * unit may leave the list by what was just saved in its record, and a reading may fail and bring none. Only what is read
 * for another brokerage replaces everything.
 */
function useUnitsRead(units: ListRecordUnits | undefined): ListRecordUnits | undefined {
  const [held, setHeld] = useState({ given: units, read: units });
  if (units !== undefined && units !== held.given)
    setHeld({ given: units, read: held.read ? withEarlier(units, held.read) : units });
  return held.read;
}

/** What stands for the units until the page has read some: no row, so no word of it is ever drawn. */
const NONE_READ = { rows: [], headers: {} as InventoryHeaders };

/** The list with the records of its units: what the inventory puts around its grid stands around the list here. */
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
  const router = useRouter();
  const frame = useRef<ListRecordDoor>(null);
  const read = useUnitsRead(units);
  const live = read?.live === true;
  const sample = read?.live === false;
  useImperativeHandle(
    door,
    () => ({
      records: (id) => read !== undefined && holdsCallOf(read, id),
      call: (id) => {
        const recording = callModeNow() === id ? callResults() : null;
        if (recording) return recording.focus();
        frame.current?.open(id, { before: () => enterCallMode(id), focus: callResults });
      },
      finish: () => {
        const its = frame.current;
        if (callModeNow() === null) its?.ask(its.close);
        else its?.close();
      },
      ask: (go) => (frame.current ? frame.current.ask(go) : go()),
      close: () => frame.current?.close(),
      focus: () => frame.current?.focus(),
    }),
    [read],
  );
  // Over HTTP on the sample company too, as Today has always saved its calls.
  const save = useMemo(() => saveDoor ?? httpSaveDoor(), [saveDoor]);
  const photos = useMemo(() => (sample ? samplePhotoSource() : null), [sample]);
  // The sample company, made anew at each read, would forget what was just saved: it is never read again.
  const readAgain = useMemo(() => (live ? () => router.refresh() : undefined), [live, router]);
  const { edit, api } = useRecordEdit({
    rows: read?.rows ?? NONE_READ.rows,
    listings: read?.listings,
    headers: read?.headers ?? NONE_READ.headers,
    labels: read?.editLabels,
    door: save,
    ...(read?.noActivate ? { noActivate: read.noActivate } : {}),
    // With it the records follow every later reading of the page, as the grid's do.
    onServerWork: readAgain,
    fullRecord: read?.fullRecord,
    calls,
  });
  const told = useMemo<DetailsEditApi | null>(
    () =>
      api && {
        ...api,
        write: async (id, change, ...rest) => {
          const out = await api.write(id, change, ...rest);
          // An edit may take its unit off the list, or bring another one. A call says by itself what it does to the list.
          if (out === "saved" && change.field !== "call") readAgain?.();
          return out;
        },
      },
    [api, readAgain],
  );
  const add = useCallback(() => router.replace(ADD_AT), [router]);
  const rows = useMemo(() => new Map(edit.rows.map((row) => [row.id, row])), [edit.rows]);
  const record = useMemo(
    () =>
      read &&
      listingRecord(read.headers, recordInputFor(read.fullRecord, read.live), read.askWords),
    [read],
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
              return row === undefined || record === undefined ? null : record.render(row);
            }}
          />
        </CallSavedContext.Provider>
      </DetailsEditProvider>
    </PhotoSourceProvider>
  );
}
