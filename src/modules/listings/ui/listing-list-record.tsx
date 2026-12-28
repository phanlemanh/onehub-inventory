"use client";

// The unit record beside a list that has no grid (row hom-nay-dung-khung-chung): the record of the inventory with its parts,
// its edits, its call mode and its foot, in the one record frame of the app (decision 0024). The page reads the units the
// list may open as it reads them for the inventory; the screen keeps its list and hears of every call saved.
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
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
import {
  callModeNow,
  callStart,
  enterCallMode,
  putAwayCall,
  useCallFromMessage,
  type CallStart,
  type MessageCall,
} from "./record-parts/call-mode-store";
import { withCalled } from "./record-parts/called-unit";
import { CallSavedContext, type OnCallSaved } from "./record-parts/call-saved";
import type { LastCalls } from "./record-parts/last-calls";
import { ReadAgainContext } from "./record-parts/read-again";
import { RecordGone } from "./record-parts/record-gone";
import { recordInputFor } from "./sample-record";
import { useRecordEdit } from "./use-record-edit";

/** The units a list may open, read by the page as it reads them for the inventory. */
export interface ListRecordUnits {
  /** Who they were read for, and in which brokerage; empty where that could not be read. */
  owner: string;
  /**
   * The unit the page's address names, where this person can no longer read it: it was taken off the inventory, or they lost
   * the right to see it. Absent where a reading did not ask, or could not tell.
   */
  gone?: string | undefined;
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
  /**
   * Opens the unit's record in its call mode, on a call begun somewhere else with `start`. A call already being recorded
   * there keeps its words and takes the focus.
   */
  call: (id: string, start?: CallStart) => void;
  /**
   * Closes the record once a call recorded in it is saved. In its call mode it held nothing else; under a phone's sheet it is
   * the record as it was, and what is typed there is asked about first.
   */
  finish: () => void;
  /**
   * Opens a call on what the unit's owner wrote (row ZL-6): before the question while one is open, which stays behind it,
   * else in the unit's record, which closes with it. It asks nothing: whoever has it opened over another call goes through
   * `ask` first. Returns what puts it away without a word.
   */
  callFrom: (id: string, message: MessageCall) => () => void;
  ask: ListRecordDoor["ask"];
  close: ListRecordDoor["close"];
  focus: ListRecordDoor["focus"];
  reading: ListRecordDoor["reading"];
}

interface ListPart {
  /** The units in the order the list shows them. */
  ids: readonly string[];
  /** Gives the focus back when the record closes; false when the row has nothing to take it. */
  returnFocus?: (id: string) => boolean;
  /** Something else of a unit in the same frame, in place of its record. */
  instead?: ListRecordInstead;
  /** A record opens there only to take a call; an address that names one opens none. */
  callsOnly?: boolean;
  fill?: boolean;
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

/** Whether these say everything of a unit: its row, and the record that goes with it. */
const readsWhole = (units: ListRecordUnits, id: string): boolean =>
  units.rows.some((row) => row.id === id) && !units.fullRecord.records[id]?.unread;

/** The units of a new reading, and the open one as it was read before, which that reading does not say everything of. */
function withOpen(next: ListRecordUnits, before: ListRecordUnits, open: string): ListRecordUnits {
  const its = before.fullRecord.records[open];
  const isIts = (id: string) => id === open || its?.listings.some((l) => l.id === id) === true;
  const kept = (ids: readonly string[] | undefined) => (ids ?? []).filter(isIts);
  const others = <T extends { id: string }>(units: readonly T[]) =>
    units.filter((unit) => unit.id !== open);
  return {
    ...next,
    rows: [...others(next.rows), ...before.rows.filter((row) => row.id === open)],
    listings: [...others(next.listings), ...before.listings.filter((l) => l.id === open)],
    fullRecord: {
      ...next.fullRecord,
      records: { ...next.fullRecord.records, ...(its && { [open]: its }) },
      keepers: {
        ...Object.fromEntries(
          Object.entries(before.fullRecord.keepers ?? {}).filter(([id]) => isIts(id)),
        ),
        ...next.fullRecord.keepers,
      },
      sent: [...new Set([...(next.fullRecord.sent ?? []), ...kept(before.fullRecord.sent)])],
    },
    noActivate: [...(next.noActivate ?? []), ...kept(before.noActivate)],
  };
}

interface UnitsRead {
  /** What the page read last. */
  given: ListRecordUnits | undefined;
  /** The unit whose record is open. */
  open: string | null;
  /** The same, with the open unit where the reading says nothing of it. */
  read: ListRecordUnits | undefined;
  /** The open unit once it can no longer be read, by the code it had. */
  gone: { id: string; code: string } | null;
  /** The person last known to have read them, and how many times the page went from one to another. */
  owner: string;
  hands: number;
}

/**
 * What the page has read of its units. A record in use never closes by a reading, and what is typed in it stays: the reading
 * is made with the open unit in its address, so it comes along though its row left the list. One that did not ask, or
 * failed, says nothing of it, and only that one unit then stays as it was read before; one that asked and can no longer
 * read it leaves none of its data. What was read for another person or another brokerage is nobody's here; a reading that
 * could not tell for whom it was says nothing of that either.
 */
function useUnitsRead(
  units: ListRecordUnits | undefined,
  open: string | null,
  /** The message whose call is open: it says enough of its unit where no reading does. */
  called: MessageCall | undefined,
): UnitsRead {
  const [held, setHeld] = useState<UnitsRead>({
    given: units,
    open,
    read: units,
    gone: null,
    owner: units?.owner ?? "",
    hands: 0,
  });
  // A reading that brought nothing leaves what was read before it.
  const given = units ?? held.given;
  if (given === held.given && open === held.open) return held;
  const owner = given?.owner || held.owner;
  const isAnother = held.owner !== "" && owner !== held.owner;
  const hands = held.hands + Number(isAnother);
  const read = given && open !== null && called ? withCalled(given, open, called) : given;
  const now = { given, open, read, gone: null, owner, hands };
  const next = (): UnitsRead => {
    if (!given || open === null || isAnother || readsWhole(given, open)) return now;
    // What the list alone says of it is less than its whole record, read before; and more than nothing.
    const isListed = given.rows.some((r) => r.id === open);
    if (isListed && !(held.read && readsWhole(held.read, open))) return now;
    const gone = held.gone?.id === open ? held.gone : null;
    const row = held.read?.rows.find((r) => r.id === open);
    if (gone || !row || !held.read) return { ...now, gone };
    if (given.gone === open) {
      const code = String(row["Listing.unitNumber"] ?? "");
      return { ...now, gone: { id: open, code } };
    }
    return { ...now, read: withOpen(given, held.read, open) };
  };
  const after = next();
  setHeld(after);
  return after;
}

const ListingRecordContext = createContext<ListingRecordDoor | null>(null);
/** The record beside the list this is drawn in or by; null where there is none. */
export const useListingRecord = (): ListingRecordDoor | null => useContext(ListingRecordContext);

/**
 * Reads the page again, the open record with it. The sample company, made anew at each read, would forget what was just saved:
 * it is never read again.
 */
function usePageReading(
  frame: RefObject<ListRecordDoor | null>,
  live: boolean,
): (() => void) | undefined {
  const router = useRouter();
  const read = useCallback(() => {
    const go = () => router.refresh();
    if (frame.current) frame.current.reading(go);
    else go();
  }, [frame, router]);
  return live ? read : undefined;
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
  callsOnly = false,
  ...list
}: ListPart &
  RecordPart & {
    /** Every unit of the list; absent only on a page without a list, where the frame still takes what stands in its place. */
    units?: ListRecordUnits;
    door?: Ref<ListingRecordDoor>;
  }) {
  const router = useRouter();
  const frame = useRef<ListRecordDoor>(null);
  const [open, setOpen] = useState<string | null>(null);
  // Before a question the record of a call stands without an address: it is as open as one that has it.
  const front = useCallFromMessage();
  const called = front === null ? undefined : callStart()?.message;
  const { read, gone, hands } = useUnitsRead(units, front ?? open, called);
  const live = read?.live === true;
  const sample = read?.live === false;
  const questioned = list.instead?.open === true;
  const beside = useMemo<ListingRecordDoor>(
    () => ({
      call: (id, start) => {
        const recording = callModeNow() === id ? callResults() : null;
        if (recording) return recording.focus();
        frame.current?.open(id, { before: () => enterCallMode(id, start), focus: callResults });
      },
      finish: () => {
        const its = frame.current;
        if (callModeNow() === null) its?.ask(its.close);
        else its?.close();
      },
      callFrom: (id, message) => {
        if (questioned) {
          enterCallMode(id, { outcome: null, message });
          return () => putAwayCall(message);
        }
        const close = () => frame.current?.close();
        const own: MessageCall = {
          ...message,
          onLeft: (dropped) => (close(), message.onLeft(dropped)),
        };
        const before = () => enterCallMode(id, { outcome: null, message: own });
        frame.current?.open(id, { before, focus: callResults, asked: true });
        return () => {
          if (callModeNow() !== id) return;
          putAwayCall(own);
          close();
        };
      },
      ask: (go) => (frame.current ? frame.current.ask(go) : go()),
      close: () => frame.current?.close(),
      focus: () => frame.current?.focus(),
      reading: (go) => (frame.current ? frame.current.reading(go) : go()),
    }),
    [questioned],
  );
  useImperativeHandle(door, () => beside, [beside]);
  // Over HTTP on the sample company too, as Today has always saved its calls.
  const save = useMemo(() => saveDoor ?? httpSaveDoor(), [saveDoor]);
  const photos = useMemo(() => (sample ? samplePhotoSource() : null), [sample]);
  const readAgain = usePageReading(frame, live);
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
  // The edits hold the rows they began with on the sample company, which is never read again: a unit the page is given later
  // is taken from that reading, and a row held here wins over it.
  const rows = useMemo(
    () => new Map([...(sample ? read.rows : []), ...edit.rows].map((row) => [row.id, row])),
    [sample, read, edit.rows],
  );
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
          <ReadAgainContext.Provider value={readAgain ?? null}>
            {edit.dialogs}
            <ListingRecordContext value={beside}>
              <ListRecord
                // Another person, or another brokerage, starts with a closed frame: nothing typed for the one before stays in it.
                key={hands}
                {...list}
                door={frame}
                front={front}
                onOpen={setOpen}
                onDraft={add}
                render={(id) => {
                  if (callsOnly && front !== id) return null;
                  // Before its row: the rows with their edits over them come one drawing after the reading.
                  if (gone?.id === id) return { title: gone.code, body: <RecordGone /> };
                  const row = rows.get(id);
                  return row === undefined || record === undefined ? null : record.render(row);
                }}
              />
            </ListingRecordContext>
          </ReadAgainContext.Provider>
        </CallSavedContext.Provider>
      </DetailsEditProvider>
    </PhotoSourceProvider>
  );
}
