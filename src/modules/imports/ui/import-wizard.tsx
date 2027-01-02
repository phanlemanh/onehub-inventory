"use client";
// The import screen (row 11, nhap-excel): five steps across the top as ReUI solution-crm-6 lays them out (owner's
// answer to Hỏi-3). The file is read in the browser; every count shown is the count the server answered.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";

import { DataRegion } from "@/components/candidate/data-region";
import type { TypedColumn } from "@/components/candidate/column-kind";
import { useOwnPress } from "@/components/candidate/own-press";
import { Badge } from "@/components/reui/badge";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/reui/frame";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/reui/stepper";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { allowedScope } from "@/modules/identity";
import { PermittedAction, useSessionRoles } from "@/modules/identity/ui";
import type { UnitAttributeValues } from "@/modules/listings";
import {
  AttributeDiffersSign,
  attributeText,
  type UnitAttributeWords,
} from "@/modules/listings/ui";

import { priceShown } from "../column-facts";
import { composedRows } from "../compose";
import type { FileAbout } from "../group-rows";
import type { LearnedItem } from "../learned";
import type { BatchAnswer, LeftOutRow } from "../left-out";
import { heldGroups, heldQuestions, isHeld } from "../held-columns";
import { NO_CHOICES, ownFieldName, stuckInField, type Choices, type Mark } from "../mark";
import { readShape, readTable } from "../read-file";
import { sentAtEnd } from "../split-write";
import { hasColumnsToAsk, type Suggestion } from "../suggestion";
import type { BookSheet, Shape } from "../shape";
import { formulaErrorsOf, isAskedReason, type MarkedTable } from "../table";
import { FILE_VALUE_OF as ATTRIBUTE_OF } from "../targets";
import { AskedReasons } from "./asked-reasons";
import {
  HELD_COPY,
  IMPORT_COPY as C,
  MARK_WORDS,
  problemWords,
  STEP_WORDS,
  type LeftOutOf,
} from "./copy";
import { ColumnMapping } from "./column-mapping";
import { bodyOf, FileContextBlock, openAgain, sayAbout, settle, type About } from "./file-context";
import { FilePick, type PickedFile } from "./file-pick";
import { ReadFromFile } from "./read-from-file";
import { SupplementBlock, suppliedColumns, suppliedShown } from "./supplement";
import { ValueQuestions } from "./value-questions";

const MARK_VARIANT: Record<
  Mark,
  "success-light" | "primary-light" | "warning-light" | "destructive-light"
> = {
  keep: "success-light",
  // Not info: that tone is the Pending status alone (VP11, AC-1), so a mark never reads as a status.
  fixed: "primary-light",
  ask: "warning-light",
  block: "destructive-light",
};
const BATCH = 200;
type Table = {
  headers: string[];
  rows: string[][];
  sheet: string | null;
  otherSheets: string[];
  fileName: string;
  /** Row NT-B, GH3: columns whose broken header took a name from a sheet of the same shape. */
  borrowed?: { index: number; sheet: string }[];
};
type Banner = "offline" | "changed" | "failed" | "busy" | "projectRefused" | null;

/**
 * Row nap-tep-khoa-khi-dang-ghi: what keeps the screen on its step. The rows are being written, the writing stopped part way
 * and «Thử lại» is the only way on, or the import is being undone. Told by the part that does it, never guessed here.
 */
type Held = "writing" | "stopped" | "undoing" | null;

/** Another import of the company held the units longer than the server waits: nothing is wrong, and a later press goes through. */
const isBusy = (r: { status: number; body: unknown }) =>
  r.status === 503 && (r.body as { error?: string } | null)?.error === "matches-busy";

const JSON_HEADERS = { "content-type": "application/json" };
export async function answer<T>(
  request: Promise<Response>,
): Promise<{ status: number; body: T | null }> {
  try {
    const r = await request;
    return { status: r.status, body: (await r.json().catch(() => null)) as T | null };
  } catch {
    return { status: 0, body: null };
  }
}

/** The columns of the column step, so the wait is laid out like what comes next (design/states.md, Chờ tải). */
const WAIT_COLUMNS: readonly TypedColumn[] = [C.columnHead, C.targetHead, C.markHead].map(
  (header, i) => ({
    field: `custom.cho-${i}` as const,
    header,
    kind: "text",
    align: "left",
    widthCh: 16,
  }),
);

/** The keyboard stands nowhere, as when the button it was on is gone: nobody has gone on to something else. */
const isFocusFree = (): boolean =>
  document.activeElement === null || document.activeElement === document.body;

/** The one panel every step tab controls: the body shows the active step. */
const STEP_PANEL = "nhap-tep-buoc";

/** Row NT-D: a row of words only, the context of the rows below it and no unit of its own. */
const isGroupRow = (marked: MarkedTable, row: number): boolean =>
  !!marked.cells[row]?.some((c) => c.why === "context-row");

export function ImportWizard({
  attributeWords,
}: {
  /** Row 3h: the words of the unit attributes, for the mark on a cell that differs from the catalog. */
  attributeWords?: UnitAttributeWords;
} = {}) {
  const [step, setStep] = useState(1);
  const [table, setTable] = useState<Table | null>(null);
  // Row NT-A: the file's sheets as read, and which sheet and header row the table is built from.
  const [book, setBook] = useState<{ sheets: BookSheet[]; fileName: string } | null>(null);
  const [shape, setShape] = useState<Shape | null>(null);
  // Row NT-P: the file chosen, named by the file row of step 1 whenever the person is on that step.
  const [picked, setPicked] = useState<PickedFile | null>(null);
  const [shapeProblem, setShapeProblem] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [marked, setMarked] = useState<MarkedTable | null>(null);
  const [choices, setChoices] = useState<Choices>(NO_CHOICES);
  // Row NT-D: what the file is about — the machine's guess and what the person said — sent beside the choices.
  const [about, setAbout] = useState<About | null>(null);
  const [banner, setBanner] = useState<Banner>(null);
  const [busy, setBusy] = useState(false);
  const [held, setHeld] = useState<Held>(null);
  const [result, setResult] = useState<Applied | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  // A team lead imports for one list agent of the company, chosen here (Hỏi-7); a list agent imports for itself.
  const forOthers = allowedScope(useSessionRoles(), "importListings") === "company";
  const [agents, setAgents] = useState<readonly { userId: string; name: string }[]>([]);
  // Row 11a: whether the list could be read. Only a 200 whose body is a list fills the picker; any other answer is a
  // server error and a request that never reached the server is a dropped connection — said where the picker stands.
  const [agentsFailed, setAgentsFailed] = useState<"offline" | "server" | null>(null);
  // True from mount and from each «Thử lại» until the answer comes; set by the press, not in the effect.
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [agentsTry, setAgentsTry] = useState(0);
  const [agent, setAgent] = useState<string | null>(null);
  // A step button pressed while something is missing says what, under the place (ledger row submit-not-disabled).
  const [nextPressed, setNextPressed] = useState(false);
  const [applyPressed, setApplyPressed] = useState(false);
  useEffect(() => {
    if (!forOthers) return;
    let live = true;
    void answer<unknown>(fetch("/api/v1/imports/list-agents")).then((r) => {
      if (!live) return;
      setAgentsLoading(false);
      if (r.status === 200 && Array.isArray(r.body)) {
        setAgents(r.body as { userId: string; name: string }[]);
        setAgentsFailed(null);
        // An «Áp» pressed while the list was missing was not a press on the picker: it opens unmarked.
        setApplyPressed(false);
      } else setAgentsFailed(r.status === 0 ? "offline" : "server");
    });
    return () => {
      live = false;
    };
  }, [forOthers, agentsTry]);

  // `keep` is the banner that stays once the preview is read again: after a conflict the person must still see why
  // the counts moved.
  // Only the newest preview may land: a press of another sheet, header row or choice before the earlier answer came back
  // makes that answer stale, and a stale one would show one table's marks over another's rows (row NT-A, round 4).
  const asked = useRef(0);
  // Only the file chosen last may land: a large file can end its read after the next one was read (row NT-E, S4-r7).
  const reading = useRef(0);

  // Row NT-E: the machine's guess, asked once per file when the column step first opens with a column the three tiers
  // leave open. A new file asks again; a new sheet or header row of the same file clears the guess and does not. An
  // answer that comes back after the file or its shape changed belongs to another table and is dropped.
  const [suggestions, setSuggestions] = useState<readonly Suggestion[]>([]);
  const [dismissed, setDismissed] = useState<ReadonlySet<number>>(new Set());
  const guessAsked = useRef(false);
  const guessFor = useRef(0);
  const forgetGuess = () => {
    guessFor.current += 1;
    setSuggestions([]);
    setDismissed(new Set());
  };
  useEffect(() => {
    if (step !== 2 || !marked || !table || guessAsked.current) return;
    if (!hasColumnsToAsk(marked.columns)) return;
    guessAsked.current = true;
    const mine = guessFor.current;
    void answer<{ suggestions?: Suggestion[] }>(
      fetch("/api/v1/imports/suggest", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ headers: table.headers, rows: table.rows, choices }),
      }),
    ).then((r) => {
      // Any failure leaves the step as the three tiers drew it: no banner, no warning (AC-7).
      if (mine !== guessFor.current || r.status !== 200) return;
      if (Array.isArray(r.body?.suggestions)) setSuggestions(r.body.suggestions);
    });
  }, [step, marked, table, choices]);

  const refresh = useCallback(
    async (t: Table, c: Choices, a: About | null, keep: Banner = null): Promise<boolean> => {
      const mine = ++asked.current;
      setBusy(true);
      const r = await answer<MarkedTable>(
        fetch("/api/v1/imports/preview", {
          method: "POST",
          headers: JSON_HEADERS,
          body: JSON.stringify({ headers: t.headers, rows: t.rows, choices: c, about: bodyOf(a) }),
        }),
      );
      if (mine !== asked.current) return false;
      setBusy(false);
      if (r.status === 0) return (setBanner("offline"), false);
      if (r.status !== 200 || !r.body) return (setBanner("failed"), false);
      setBanner(keep);
      setMarked(r.body);
      // The guess is kept beside the answers; a preview of settled contexts brings none.
      const lines = r.body.about?.lines;
      if (a && !a.contexts && lines) setAbout((now) => now && { ...now, lines, guessedFrom: c });
      return true;
    },
    [],
  );

  const choose = (next: Choices) => {
    if (held) return;
    setChoices(next);
    if (table) void refresh(table, next, about);
  };

  // A step opens at its start. Left where the last step ended, the browser holds the reader's place from the bottom, and
  // the column table jumped when a late guess made it longer.
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [step]);

  // The button that wrote the rows is gone, and «Hoàn tác» stands there: the keyboard goes to what was written instead. A
  // person who went on to something else meanwhile, the search of the page for one, is left there.
  const doneWords = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (step === 5 && isFocusFree()) doneWords.current?.focus({ preventScroll: true });
  }, [step]);

  /** What ApplyBatches says of itself. A write that starts leaves nothing behind of the press before it. */
  function hold(next: Held) {
    setHeld(next);
    if (next !== "writing") return;
    setBanner(null);
    // A preview still on its way would change the marks over rows that are being written.
    asked.current += 1;
  }

  /** «Tiếp» and the step bar: leaving the first step settles what the file is about; coming back opens it again. */
  async function go(to: number) {
    // The one door of the step bar, for the mouse and the keys: a trigger hears Enter by itself, drawn disabled or not.
    if (!table || held) return;
    // A file that was written is not opened again: the first step asks for another one.
    if (step === 5) return to === 1 ? (forgetFile(), setResult(null), setStep(1)) : undefined;
    if (step === 1 && to > 1) {
      if (busy) return;
      if (about?.lines) {
        const next = settle(about, about.lines);
        if (!(await refresh(table, choices, next))) return;
        setAbout(next);
      }
    }
    if (to === 1 && about?.contexts) {
      const next = openAgain(about);
      setAbout(next);
      // Another choice of columns can say more about the file: the guess is asked again.
      if (about.guessedFrom !== choices) void refresh(table, choices, next);
    }
    setStep(to);
  }

  /** Build the table of one shape of the file and read the preview again from fresh choices (row NT-A, AC-2). */
  async function applyShape(sheets: BookSheet[], fileName: string, next: Shape) {
    asked.current += 1;
    forgetGuess();
    setBusy(false);
    setShape(next);
    setShapeProblem(null);
    setMarked(null);
    setChoices(NO_CHOICES);
    setAbout(null);
    const t = readShape(sheets, next);
    if (!t.ok) {
      setTable(null);
      return setShapeProblem(t.problem === "header-only" ? C.noRowsUnderHeader : problemWords(t));
    }
    const tab = {
      headers: t.headers,
      rows: t.rows,
      sheet: t.sheet,
      otherSheets: t.otherSheets,
      ...(t.borrowed ? { borrowed: t.borrowed } : {}),
      fileName,
    };
    const start = t.origin ? { origin: { fileName, ...t.origin }, answers: {} } : null;
    setTable(tab);
    setAbout(start);
    await refresh(tab, NO_CHOICES, start);
  }

  /** Nothing of the file on the screen stays, the reads and answers on their way included. */
  function forgetFile() {
    reading.current += 1;
    asked.current += 1;
    forgetGuess();
    guessAsked.current = false;
    // The old table leaves the screen before the read starts: the step bar opens on `table` alone, so a table left here
    // let the column step ask about the old file again and draw its guesses on the new one's columns (S4-r7).
    setTable(null);
    setMarked(null);
    setProblem(null);
    setShapeProblem(null);
    setBook(null);
    setShape(null);
    setAbout(null);
    setPicked(null);
  }

  async function onFile(file: File) {
    forgetFile();
    const mine = reading.current;
    setPicked({ name: file.name, size: file.size });
    setBusy(true);
    // Whatever the reader throws, the step says the file cannot be read and is never left busy (row 11b).
    let t: Awaited<ReturnType<typeof readTable>>;
    try {
      t = await readTable(file, file.name);
    } catch {
      t = { ok: false, problem: "broken" };
    }
    if (mine !== reading.current) return;
    setBusy(false);
    if (!t.ok) return setProblem(problemWords(t));
    if (t.book && t.shape) {
      setBook({ sheets: t.book, fileName: file.name });
      setShape(t.shape);
    }
    const tab = {
      headers: t.headers,
      rows: t.rows,
      sheet: t.sheet,
      otherSheets: t.otherSheets,
      ...(t.borrowed ? { borrowed: t.borrowed } : {}),
      fileName: file.name,
    };
    const start = t.origin ? { origin: { fileName: file.name, ...t.origin }, answers: {} } : null;
    setTable(tab);
    setChoices(NO_CHOICES);
    setAbout(start);
    await refresh(tab, NO_CHOICES, start);
  }

  /** Open the import (importListings); the batches are written by ApplyBatches under continueImport. */
  async function openRun(): Promise<string | null> {
    if (!table || !marked) return null;
    const expected = { ...marked.counts, createCount: marked.createCount };
    const open = await answer<{ id: string; error?: string }>(
      fetch("/api/v1/imports", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({
          headers: table.headers,
          rows: table.rows,
          choices,
          fileName: table.fileName,
          sheetName: table.sheet,
          expected,
          about: settledAbout,
          ...(forOthers && agent ? { listAgentUserId: agent } : {}),
        }),
      }),
    );
    if (open.status === 0) return (setBanner("offline"), null);
    if (open.status === 409 && open.body?.error === "project-refused")
      return (setBanner("projectRefused"), null);
    if (open.status === 409)
      return (setBanner("changed"), void refresh(table, choices, about, "changed"), null);
    if (isBusy(open)) return (setBanner("busy"), null);
    if (open.status !== 201 || !open.body) return (setBanner("failed"), null);
    return open.body.id;
  }

  const settledAbout = about?.contexts ? bodyOf(about) : undefined;
  const supplied = marked ? suppliedColumns(marked) : [];
  const skipped = choices.skipRows ?? [];
  // A column that waits blocks every cell of it: it is one thing to answer, not one for each row.
  const waiting = heldGroups(marked?.columns ?? []);
  // «Áp» names every one of them, in the order the step asks about them.
  const named = [...waiting.alone, ...waiting.together];
  const heldAt = new Set((marked?.columns ?? []).flatMap((c) => (isHeld(c) ? [c.index] : [])));
  // The columns that wait are counted by their presses, not once each: one press answers every column of the last group.
  const asks =
    (marked?.questions.filter((q) => q.kind !== "column" || !heldAt.has(q.column)).length ?? 0) +
    heldQuestions(marked?.columns ?? []);
  const heldCells =
    marked?.cells.reduce(
      (n, row) => n + row.filter((c, j) => heldAt.has(j) && c.mark === "block").length,
      0,
    ) ?? 0;
  const blocks = (marked?.counts.block ?? 0) - heldCells + heldAt.size;
  const agentMissing = forOthers && !agent;
  const stuck = marked?.columns.filter(stuckInField) ?? [];
  const applyBlocked =
    marked && !marked.canApply
      ? heldAt.size > 0
        ? HELD_COPY.first(named.map((c) => c.header.trim() || ownFieldName(c)))
        : stuck.length > 0
          ? C.columnsFirst(stuck.map((c) => c.header.trim() || `Cột ${c.index + 1}`))
          : blocks > 0
            ? C.fixBlocksFirst(blocks)
            : C.nothingToApply
      : null;
  const heldWords =
    held === "writing" ? C.writingHolds : held === "undoing" ? C.undoingHolds : null;
  return (
    <>
      <p className="text-muted-foreground md:hidden" data-state="dien-thoai">
        {C.phone}
      </p>
      <div className="hidden md:block">
        {/* Always there, so that a screen reader hears the words come; the foot of the frame shows them to the eye. Not in
            the foot: at rest it holds only buttons (ledger row form-field-layout). */}
        <p role="status" data-state="vi-sao-khoa" className="sr-only">
          {heldWords}
        </p>
        <Frame stacked className="w-full">
          <FrameHeader>
            <FrameTitle>{STEP_WORDS[step - 1]}</FrameTitle>
            {table ? (
              <FrameDescription>{`${table.fileName} · ${C.rows(table.rows.length)}`}</FrameDescription>
            ) : null}
          </FrameHeader>
          <FramePanel className="overflow-x-auto">
            {/* The stepper's root is the tablist: it holds only the step bar, so the tabs are its own children.
                  StepperNav renders a <nav> landmark that would stand between the tablist and its tabs, so the
                  row here is a plain element with the same orientation hook. */}
            <Stepper value={step} onValueChange={(s) => s < 5 && void go(s)} className="w-full">
              <div
                data-slot="stepper-nav"
                data-orientation="horizontal"
                className="group/stepper-nav inline-flex min-w-full flex-row"
              >
                {STEP_WORDS.map((w, i) => (
                  <StepperItem
                    key={w}
                    step={i + 1}
                    disabled={step !== i + 1 && (held !== null || (step === 5 && i > 0))}
                    // Row NT-A, AC-9: the last step keeps its own width (the stepper's own not-last rule), and the
                    // others share the room by their content, so the four connectors come out the same length.
                    className="relative not-last:flex-auto"
                  >
                    <StepperTrigger aria-controls={STEP_PANEL}>
                      <StepperIndicator>{i + 1}</StepperIndicator>
                      {/* One line each: the panel scrolls sideways when the bar is too narrow, so a step name
                          never breaks onto a second line and makes its step taller than the others (row VP12,
                          «Giá trị và mã» at 1024 on Linux Chromium). */}
                      <StepperTitle className="whitespace-nowrap">{w}</StepperTitle>
                    </StepperTrigger>
                    {i < STEP_WORDS.length - 1 ? <StepperSeparator /> : null}
                  </StepperItem>
                ))}
              </div>
            </Stepper>
          </FramePanel>
          {banner ? (
            <FramePanel
              role="status"
              data-state={`banner-${banner}`}
              className="flex items-center justify-between gap-3"
            >
              <span>{C[banner]}</span>
              {/* «Thử lại» here reads the preview again; a busy company is met by pressing «Áp», which stays where it is. */}
              {table && banner !== "busy" && !held ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void refresh(table, choices, about)}
                >
                  {C.retry}
                </Button>
              ) : null}
            </FramePanel>
          ) : null}
          <FramePanel id={STEP_PANEL} role="tabpanel" aria-labelledby={`stepper-tab-${step}`}>
            {step === 1 ? (
              <div
                className="flex flex-col gap-3"
                data-tep={marked && !busy ? "da-doc" : "chua-chon"}
              >
                {/* Row NT-P (CF1): a real «Chọn tệp» button in the drop zone, then one row naming the file with «Đổi tệp».
                    The browser's own file control still never shows (row VP13, AC-4). */}
                <FilePick
                  inputRef={fileInput}
                  file={picked}
                  busy={busy}
                  read={book !== null || table !== null}
                  onFile={(f) => void onFile(f)}
                />
                {nextPressed && !marked && !busy ? (
                  <p role="alert" data-slot="field-missing" className="text-sm text-destructive">
                    {C.chooseFileFirst}
                  </p>
                ) : null}
                {/* Over a second of reading or of the server's answer: rows laid out like the column table. */}
                {busy && !marked ? (
                  <DataRegion
                    title={C.columnHead}
                    columns={WAIT_COLUMNS}
                    rows={[]}
                    status="loading"
                  />
                ) : null}
                {problem ? (
                  <div role="alert" data-state="tep-loi" className="flex items-center gap-3">
                    <p>{problem}</p>
                    <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                      {C.chooseAgain}
                    </Button>
                  </div>
                ) : null}
                {about?.lines ? (
                  <FileContextBlock
                    lines={about.lines}
                    answers={about.answers}
                    onAnswers={(answers) => {
                      const { next, ask } = sayAbout(about, answers);
                      setAbout(next);
                      if (ask && table) void refresh(table, choices, next);
                    }}
                    {...(marked?.about
                      ? { groupRows: marked.about.groupRows, noteRows: marked.about.noteRows }
                      : {})}
                    {...(about.notes ? { notes: about.notes } : {})}
                    onNotes={(notes) => setAbout({ ...about, notes })}
                  />
                ) : null}
                {book && shape ? (
                  <ReadFromFile
                    book={book.sheets}
                    shape={shape}
                    onShape={(next) => void applyShape(book.sheets, book.fileName, next)}
                  />
                ) : null}
                {shapeProblem ? (
                  <p role="alert" data-state="tieu-de-loi" className="text-sm text-destructive">
                    {shapeProblem}
                  </p>
                ) : null}
                <RecentImports />
              </div>
            ) : null}
            {step === 2 && marked && table ? (
              <div className="flex flex-col gap-6">
                <ColumnMapping
                  columns={marked.columns}
                  rows={table.rows.filter((_, i) => !isGroupRow(marked, i))}
                  choices={choices}
                  choose={choose}
                  {...(table.borrowed ? { borrowed: table.borrowed } : {})}
                  suggestions={suggestions}
                  dismissed={dismissed}
                  customFields={marked.customFields}
                  onDismiss={(i) => setDismissed((d) => new Set([...d, i]))}
                />
                {about && marked.about ? (
                  <SupplementBlock
                    fills={marked.about.fills}
                    answers={about.supplement ?? {}}
                    onAnswers={(supplement) => {
                      const next = { ...about, supplement };
                      setAbout(next);
                      void refresh(table, choices, next);
                    }}
                  />
                ) : null}
              </div>
            ) : null}
            {step === 3 && marked ? (
              <ValueQuestions
                marked={marked}
                rows={table?.rows ?? []}
                choices={choices}
                choose={choose}
              />
            ) : null}
            {step === 4 && marked ? (
              <div className="flex flex-col gap-3">
                {forOthers && agentsFailed ? (
                  <div className="max-w-sm">
                    <Field>
                      <p className="text-sm font-medium" data-slot="field-label">
                        {C.pickAgent}
                      </p>
                      <div
                        role="alert"
                        data-state="dau-chu-loi"
                        className="flex items-center gap-3 text-sm"
                      >
                        <p>{C.agentsFailed(agentsFailed === "offline")}</p>
                        <Button
                          id="chon-dau-chu-thu-lai"
                          variant="outline"
                          size="sm"
                          disabled={agentsLoading}
                          onClick={() => {
                            setAgentsLoading(true);
                            setAgentsTry((n) => n + 1);
                          }}
                        >
                          {C.retry}
                        </Button>
                      </div>
                    </Field>
                  </div>
                ) : forOthers ? (
                  <div className="max-w-sm">
                    <Field data-invalid={applyPressed && agentMissing ? true : undefined}>
                      <FieldLabel htmlFor="chon-dau-chu">{C.pickAgent}</FieldLabel>
                      <Select
                        value={agent}
                        disabled={held !== null}
                        onValueChange={(v) => setAgent(v ? String(v) : null)}
                        items={agents.map((a) => ({ value: a.userId, label: a.name }))}
                      >
                        <SelectTrigger
                          id="chon-dau-chu"
                          data-slot="chon-dau-chu"
                          aria-invalid={applyPressed && agentMissing ? true : undefined}
                        >
                          <SelectValue placeholder={C.pickAgent} />
                        </SelectTrigger>
                        <SelectContent>
                          {agents.map((a) => (
                            <SelectItem key={a.userId} value={a.userId}>
                              {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {applyPressed && agentMissing ? (
                        <p
                          role="alert"
                          data-slot="field-missing"
                          className="text-sm text-destructive"
                        >
                          {C.chooseAgentFirst}
                        </p>
                      ) : null}
                    </Field>
                  </div>
                ) : null}
                {applyPressed && applyBlocked ? (
                  <p
                    role="alert"
                    data-slot="form-missing"
                    className="text-sm wrap-anywhere text-destructive"
                  >
                    {applyBlocked}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-3" data-state="dem-dau">
                  {(Object.keys(MARK_WORDS) as Mark[]).map((m) => (
                    <span key={m} className="flex items-center gap-1.5 text-sm">
                      <Badge variant={MARK_VARIANT[m]}>{MARK_WORDS[m]}</Badge>
                      <span data-mark={m}>{marked.counts[m]}</span>
                    </span>
                  ))}
                </div>
                <AskedReasons marked={marked} />
                <MultipliedPrices marked={marked} rows={table!.rows} />
                {marked.notCreatedCount > 0 ? (
                  <p className="text-muted-foreground text-sm" data-state="chua-nhap">
                    {C.notCreated(marked.notCreatedCount)}
                  </p>
                ) : null}
                <FormulaErrorLines marked={marked} rows={table!.rows} />
                {/* Width 0, at least the full row: the rows scroll inside the list instead of widening the page. */}
                <div
                  role="list"
                  className="w-0 min-w-full overflow-x-auto rounded-xl border text-sm"
                >
                  <div className="text-muted-foreground flex w-max min-w-full border-b">
                    <span className="w-28 shrink-0 px-3 py-2" />
                    {marked.columns.map((c) => (
                      <span key={c.index} className="w-40 shrink-0 truncate px-3 py-2">
                        {c.header}
                        {c.target && "custom" in c.target ? (
                          <span className="block truncate text-xs">
                            {HELD_COPY.into(marked.customFields.names[c.target.custom] ?? "", true)}
                          </span>
                        ) : null}
                      </span>
                    ))}
                    {supplied.map((c) => (
                      <span
                        key={c.field}
                        data-bo-sung={c.field}
                        className="w-40 shrink-0 truncate px-3 py-2"
                      >
                        {c.name}
                        <span className="block text-xs">{C.supplied}</span>
                      </span>
                    ))}
                  </div>
                  {table!.rows.slice(0, 50).map((r, i) =>
                    // Row NT-D: a row of words is no unit, so it has no cells and nothing to leave out.
                    isGroupRow(marked, i) ? (
                      <div
                        role="listitem"
                        key={i}
                        data-dong-chu
                        className="border-b bg-muted px-3 py-2 text-muted-foreground last:border-0"
                      >
                        {r.filter((c) => c.trim() !== "").join(" ")}
                      </div>
                    ) : (
                      <div
                        role="listitem"
                        key={i}
                        data-skipped={skipped.includes(i) || undefined}
                        className="flex w-max min-w-full border-b last:border-0 data-[skipped]:opacity-50"
                      >
                        <span className="w-28 shrink-0 px-2 py-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={held !== null}
                            aria-pressed={skipped.includes(i)}
                            aria-label={`${C.skipRow} ${i + 1}`}
                            onClick={() =>
                              choose({
                                ...choices,
                                skipRows: skipped.includes(i)
                                  ? skipped.filter((r) => r !== i)
                                  : [...skipped, i],
                              })
                            }
                          >
                            {skipped.includes(i) ? C.keepRow : C.skipRow}
                          </Button>
                        </span>
                        {marked.columns.map((c) => {
                          const cell = marked.cells[i]?.[c.index];
                          // Row 3h (AC-8): the file's value stays shown, the grid's mark after it holds the catalog's.
                          const field =
                            c.target && "standard" in c.target
                              ? ATTRIBUTE_OF[c.target.standard]
                              : undefined;
                          const differs =
                            attributeWords && field && cell?.catalog !== undefined ? (
                              <AttributeDiffersSign
                                words={attributeWords}
                                catalogShown={attributeText(
                                  attributeWords,
                                  field,
                                  cell.catalog as UnitAttributeValues[typeof field],
                                )}
                              />
                            ) : null;
                          // Row NT-A, AC-7: a formula's error shows empty, its mark says it is kept as written.
                          const error = cell?.why === "formula-error";
                          // Row NT-C: a cell asked for one of its reasons says it, on hover and to a screen reader.
                          const why =
                            cell?.mark === "ask" && isAskedReason(cell.why)
                              ? C.askedWhy(cell.why, c.facts?.priceMedian)
                              : null;
                          const mark = cell ? MARK_WORDS[cell.mark] : "";
                          const price = cell ? priceShown(c.target, r[c.index] ?? "", cell) : null;
                          const ours = suppliedShown(marked, i, c.index);
                          if (ours)
                            return (
                              <span
                                key={c.index}
                                data-bo-sung
                                title={`${MARK_WORDS.fixed} — ${ours.source}`}
                                className="w-40 shrink-0 truncate px-3 py-2 italic"
                              >
                                {ours.text}
                              </span>
                            );
                          return (
                            <span
                              key={c.index}
                              data-o-loi={error || undefined}
                              data-why={why ? cell?.why : undefined}
                              title={error ? C.formulaErrorMark : why ? `${mark} — ${why}` : mark}
                              className={`w-40 shrink-0 truncate px-3 py-2 ${differs ? "flex items-center gap-1" : ""} ${cell?.mark === "ask" ? "bg-warning/10" : cell?.mark === "block" ? "bg-destructive/10" : ""}`}
                            >
                              {error ? null : differs ? (
                                <span className="truncate">{r[c.index]}</span>
                              ) : (
                                r[c.index]
                              )}
                              {differs}
                              {price ? <ReadPrice {...price} /> : null}
                              {why ? <span className="sr-only">{` ${mark}: ${why}`}</span> : null}
                            </span>
                          );
                        })}
                        {supplied.map((c) => {
                          const ours = suppliedShown(marked, i, c.field);
                          return (
                            <span
                              key={c.field}
                              data-bo-sung={c.field}
                              title={ours ? `${MARK_WORDS.fixed} — ${ours.source}` : ""}
                              className="w-40 shrink-0 truncate px-3 py-2 italic"
                            >
                              {ours?.text}
                            </span>
                          );
                        })}
                      </div>
                    ),
                  )}
                </div>
              </div>
            ) : null}
            {step === 5 && result ? (
              <div className="flex flex-col gap-2" data-state="xong">
                <ImportDone
                  {...result}
                  joined={(about?.origin.sheets.length ?? 0) > 1}
                  wordsRef={doneWords}
                />
                {marked && marked.notCreatedCount > 0 ? (
                  <p className="text-muted-foreground text-sm" data-state="chua-nhap">
                    {C.notCreated(marked.notCreatedCount)}
                  </p>
                ) : null}
                {marked && table ? (
                  <FormulaErrorLines marked={marked} rows={table.rows} cellsLine={false} />
                ) : null}
                {marked && marked.keptCount > 0 ? (
                  <p className="text-muted-foreground text-sm" data-state="giu-chu-goc">
                    {C.keptCells(marked.keptCount)}
                  </p>
                ) : null}
                {result.learned.length ? (
                  <div className="flex flex-col gap-1 text-sm">
                    <p className="text-muted-foreground">{C.learned}</p>
                    <ul className="list-disc pl-5" data-state="vua-hoc">
                      {result.learned.map((item, i) => (
                        <li key={`${item.concept}-${i}`}>{C.learnedItem(item)}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
          </FramePanel>
          <FrameFooter className="flex-row flex-wrap items-center justify-end gap-2">
            {/* Where «Quay lại» stood. Read out by the region above, once. */}
            {heldWords ? (
              <p aria-hidden className="text-muted-foreground min-w-0 flex-1 text-end text-sm">
                {heldWords}
              </p>
            ) : null}
            {step > 1 && step < 5 && !held ? (
              <Button variant="outline" onClick={() => void go(step - 1)}>
                {C.back}
              </Button>
            ) : null}
            {step < 4 ? (
              // The button keeps the focus while the file is read again: a person on the keyboard goes on from it.
              <span className={busy ? "flex opacity-50" : "flex"}>
                <Button
                  disabled={busy}
                  focusableWhenDisabled
                  onClick={() => {
                    if (!marked) {
                      setNextPressed(true);
                      fileInput.current?.focus();
                      return;
                    }
                    setNextPressed(false);
                    void go(step + 1);
                  }}
                >
                  {C.next}
                  {step === 2 || step === 3 ? ` (${asks})` : ""}
                </Button>
              </span>
            ) : null}
            {step === 4 && marked ? (
              <>
                {blocks > 0 && !held ? (
                  <Button variant="outline" onClick={() => void go(2)}>
                    {C.blocked(blocks)}
                  </Button>
                ) : null}
                <PermittedAction action="continueImport">
                  <ApplyBatches
                    busy={busy}
                    blocked={agentMissing || applyBlocked !== null || !table}
                    onBlocked={() => {
                      setApplyPressed(true);
                      if (agentsFailed) document.getElementById("chon-dau-chu-thu-lai")?.focus();
                      else if (agentMissing) document.getElementById("chon-dau-chu")?.focus();
                    }}
                    words={C.apply(marked.createCount, marked.keptCount)}
                    table={table!}
                    choices={choices}
                    promised={promisedRows(marked, table?.rows ?? [])}
                    about={settledAbout}
                    newFieldColumns={sentAtEnd(marked.columns)}
                    // Whatever is thrown before the import has its id, nothing was opened that the screen knows of.
                    open={() => openRun().catch(() => (setBanner("failed"), null))}
                    onBusy={setBusy}
                    onBanner={setBanner}
                    onHeld={hold}
                    onDone={(r) => (setResult(r), setStep(5))}
                  />
                </PermittedAction>
              </>
            ) : null}
            {step === 5 ? (
              result ? (
                <PermittedAction action="undoImport">
                  <UndoImport
                    id={result.id}
                    onUndoing={(undoing) => setHeld(undoing ? "undoing" : null)}
                    onDone={(keptCodes) => (
                      forgetFile(),
                      setResult(null),
                      setStep(1),
                      setProblem(keptCodes.length ? C.undoneKept(keptCodes) : C.undone)
                    )}
                  />
                </PermittedAction>
              ) : null
            ) : null}
          </FrameFooter>
        </Frame>
      </div>
    </>
  );
}

/** A row the preview promised, counted over the whole file from 0, with its code as the file says it. */
export type PromisedRow = { row: number; code: string };
/**
 * The rows a preview promised; a code composed of tower, floor and stack is said composed. `isPromised` is for a screen
 * that says what becomes of each row by its own reading.
 */
export function promisedRows(
  marked: MarkedTable,
  rows: readonly (readonly string[])[],
  isPromised: (row: number) => boolean = (row) => marked.rows[row]?.fate === "create",
): PromisedRow[] {
  const unitAt = marked.columns.findIndex(
    (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
  );
  const read = composedRows(marked.columns, rows);
  return marked.rows.flatMap((_, row) =>
    isPromised(row) ? [{ row, code: (read[row]?.[unitAt] ?? "").trim() }] : [],
  );
}

/** A promised row that got no listing, as a person reads it. */
export type LeftOutShown = LeftOutRow & { code: string };
/** What an import wrote, and what of its promise it did not. */
export interface Applied {
  id: string;
  created: number;
  learned: LearnedItem[];
  leftOut: LeftOutShown[];
  /** The server could not read the list for some batch: the rows named are not all of them. */
  leftOutUnread: boolean;
}

/** The sentence over the rows left out, or the one that says they could not be read; null when nothing was left out. */
export const leftOutSays = (
  { leftOut, leftOutUnread }: Pick<Applied, "leftOut" | "leftOutUnread">,
  of: LeftOutOf,
): string | null =>
  leftOut.length > 0 ? C.leftOut(leftOut.length) : leftOutUnread ? C.leftOutUnread(of) : null;

/** The first words of the finish screen. Read out with the sentence of the rows left out, never with the rows. */
function ImportDone({
  joined,
  wordsRef,
  ...applied
}: Applied & { joined: boolean; wordsRef: Ref<HTMLParagraphElement> }) {
  const done = (
    <p ref={wordsRef} tabIndex={-1} className="font-medium outline-none">
      {C.done(applied.created)}
    </p>
  );
  const says = leftOutSays(applied, "file");
  if (!says) return done;
  return (
    <>
      <div role="status" className="flex flex-col gap-2">
        {done}
        <p
          className="text-sm"
          data-state={applied.leftOut.length > 0 ? undefined : "bi-bo-chua-doc"}
        >
          {says}
        </p>
      </div>
      <LeftOutRows
        rows={applied.leftOut}
        unread={applied.leftOutUnread}
        of="file"
        joined={joined}
      />
    </>
  );
}

/**
 * Each promised row that got no listing: its number, its code and why. All of them, in a region that scrolls by itself:
 * a list cut short would again leave a row out in silence. The sentence over it is the caller's (leftOutSays).
 */
export function LeftOutRows({
  rows,
  unread,
  of,
  joined = false,
}: {
  rows: readonly LeftOutShown[];
  unread: boolean;
  of: LeftOutOf;
  /** The file's sheets were joined: the rows are counted across them. */
  joined?: boolean;
}) {
  if (rows.length === 0) return null;
  const stands = rows.some((r) => r.why === "same-file" || r.why === "listed");
  return (
    <div className="flex min-w-0 flex-col gap-2 text-sm" data-state="bi-bo">
      {/* Width 0, at least the full row, and a tab stop: as the pasted rows of paste-add-dialog.tsx. */}
      <div
        role="region"
        aria-label={C.leftOutRegion}
        tabIndex={0}
        className="focus-visible:ring-ring max-h-80 w-0 min-w-full overflow-auto rounded-xl border outline-none focus-visible:ring-2"
      >
        <div role="list">
          {rows.map((r) => (
            <p
              role="listitem"
              key={r.row}
              className="border-b px-3 py-2 wrap-break-word last:border-0"
            >
              {C.leftOutRow(r.row)} · <span className="font-medium">{r.code}</span> ·{" "}
              {C.leftOutWhy(r, of)}
            </p>
          ))}
        </div>
      </div>
      {unread ? (
        <p role="status" data-state="bi-bo-chua-doc">
          {C.leftOutUnread(of)}
        </p>
      ) : null}
      <p className="text-muted-foreground">{C.leftOutNote(of, { joined, stands })}</p>
    </div>
  );
}

/** Writes the batches of an open import, 200 rows each; a batch that fails stops with the rows written so far kept. */
export function ApplyBatches(props: {
  /** Something is being written: the only thing that disables the button (ledger row submit-not-disabled). */
  busy: boolean;
  /** Something is missing: pressing calls `onBlocked` and writes nothing. */
  blocked: boolean;
  onBlocked: () => void;
  words: string;
  table: Table;
  choices: Choices;
  /** The rows the preview shown promised: the server is asked which of them got no listing. */
  promised: PromisedRow[];
  /** Row NT-D: what the file is about, as it was opened; the server refuses a batch that says anything else. */
  about?: FileAbout | undefined;
  /** The columns whose cells the last batch carries for the whole file: new fields', and split ones (row NT-C3). */
  newFieldColumns: number[];
  open: () => Promise<string | null>;
  onBusy: (b: boolean) => void;
  onBanner: (b: null) => void;
  /**
   * Given by a screen the person could leave: it is told when it must hold still. The button then says that it writes, keeps
   * the focus, and hears no second press of a double one. The paste dialog holds itself and gives none.
   */
  onHeld?: (held: "writing" | "stopped" | null) => void;
  onDone: (r: Applied) => void;
}) {
  // The import opened and how far it got: a batch that fails keeps both, so «Thử lại» sends that very batch again on
  // the same import instead of opening a new one (AC-7; S4-r2 t1). The server writes a batch whole or not at all.
  const [progress, setProgress] = useState<
    (Applied & { next: number; promised: PromisedRow[] }) | null
  >(null);
  const [failed, setFailed] = useState<"offline" | "server" | "busy" | "reopen" | null>(null);
  // One write loop at a time: a second press while one runs does nothing (S4-r3 t9).
  const running = useRef(false);
  const [writing, setWriting] = useState(false);
  const holds = props.onHeld !== undefined;
  const own = useOwnPress(holds && !writing ? (failed ?? "apply") : null);
  // «Áp» and «Thử lại» are two buttons, one in the place of the other: whoever pressed the one goes on from the other. A
  // person who went on to something else on the screen is left there.
  const button = useRef<HTMLButtonElement>(null);
  const hasRun = useRef(false);
  useLayoutEffect(() => {
    if (!holds || !hasRun.current) return;
    if (isFocusFree()) button.current?.focus();
  }, [holds, writing, failed]);
  /** How far the import is as it runs: what an error thrown in the middle must not lose. */
  const reached = useRef<typeof progress>(null);
  async function run() {
    if (running.current) return;
    running.current = true;
    hasRun.current = true;
    reached.current = progress;
    setWriting(true);
    props.onHeld?.("writing");
    try {
      await write();
      props.onHeld?.(reached.current ? "stopped" : null);
    } catch (error) {
      if (!holds) throw error;
      // Opened, the import is there with the rows written so far: it is said and gone on with, never opened again.
      if (reached.current) {
        setProgress(reached.current);
        setFailed("server");
      }
      props.onHeld?.(reached.current ? "stopped" : null);
      props.onBusy(false);
    } finally {
      running.current = false;
      setWriting(false);
    }
  }
  async function write() {
    props.onBusy(true);
    let at = progress;
    if (!at) {
      const id = await props.open();
      if (!id) return props.onBusy(false);
      // The promise is the one on the screen when the button was pressed, whatever is pressed while the rows are written.
      const { promised } = props;
      const none = { created: 0, learned: [], leftOut: [], leftOutUnread: false };
      at = { id, next: 0, promised, ...none };
      reached.current = at;
    }
    const codeOf = new Map(at.promised.map(({ row, code }) => [row, code]));
    const { table, choices, about } = props;
    for (let b = at.next; b * BATCH < table.rows.length; b += 1) {
      const last = (b + 1) * BATCH >= table.rows.length;
      const allNewFieldCells: Record<string, string> = {};
      if (last)
        table.rows.forEach((r, i) =>
          props.newFieldColumns.forEach((j) => (allNewFieldCells[`${i}:${j}`] = r[j] ?? "")),
        );
      const id: string = at.id;
      const promised = at.promised.map(({ row }) => row);
      const res: { status: number; body: BatchAnswer | null } = await answer<BatchAnswer>(
        fetch(`/api/v1/imports/${id}/batches`, {
          method: "POST",
          headers: JSON_HEADERS,
          body: JSON.stringify({
            headers: table.headers,
            rows: table.rows.slice(b * BATCH, (b + 1) * BATCH),
            choices,
            about,
            batchNo: b,
            rowOffset: b * BATCH,
            last,
            promised: promised.filter((r) => r >= b * BATCH && r < (b + 1) * BATCH),
            ...(last ? { allNewFieldCells } : {}),
          }),
        }),
      );
      if (res.status !== 200 || !res.body) {
        setProgress({ ...at, next: b });
        const error = (res.body as { error?: string } | null)?.error;
        setFailed(
          res.status === 0
            ? "offline"
            : res.status === 409 && error === "table-changed"
              ? "reopen"
              : isBusy(res)
                ? "busy"
                : "server",
        );
        return props.onBusy(false);
      }
      const { created, learned, leftOut } = res.body;
      at = {
        ...at,
        next: b + 1,
        created: at.created + created,
        learned: learned ?? at.learned,
        leftOut: [
          ...at.leftOut,
          ...(leftOut ?? []).map((r) => ({ ...r, code: codeOf.get(r.row) ?? "" })),
        ],
        leftOutUnread: at.leftOutUnread || leftOut === null,
      };
      reached.current = at;
    }
    reached.current = null;
    props.onHeld?.(null);
    setProgress(null);
    setFailed(null);
    props.onBusy(false);
    props.onBanner(null);
    const { next: _next, promised: _promised, ...applied } = at;
    props.onDone(applied);
  }
  const guarded = (what: ReactNode) =>
    holds ? (
      // The mark is there for the second press (second-press.ts): a whole file is written, or an import undone, by one that
      // was meant for the button before.
      <span className="contents" data-sends-out {...own.guard}>
        {what}
      </span>
    ) : (
      what
    );
  if (failed === "reopen" && progress)
    return (
      <div role="alert" data-state="mo-lai-lan-nap" className="flex items-center gap-3">
        <p>
          {C.reopen(
            Math.min(progress.next * BATCH, props.table.rows.length),
            props.table.rows.length,
          )}
        </p>
      </div>
    );
  if (failed && progress && !(holds && writing))
    return (
      <div role="alert" data-state="ghi-do-dang" className="flex items-center gap-3">
        <div className="flex flex-col gap-1">
          <p>
            {C.batchStopped(
              Math.min(progress.next * BATCH, props.table.rows.length),
              props.table.rows.length,
              failed === "offline",
              failed === "busy",
            )}
          </p>
          {holds ? <p>{C.stoppedHolds}</p> : null}
        </div>
        {guarded(
          <Button ref={button} variant="outline" disabled={writing} onClick={() => void run()}>
            {C.retry}
          </Button>,
        )}
      </div>
    );
  return guarded(
    <Button
      ref={button}
      disabled={props.busy || writing}
      focusableWhenDisabled={holds && writing}
      onClick={() => (props.blocked ? props.onBlocked() : void run())}
    >
      {holds && writing ? C.writing : props.words}
    </Button>,
  );
}

/** Undo a whole import. */
function UndoImport(props: {
  id: string;
  onUndoing: (undoing: boolean) => void;
  onDone: (keptCodes: string[]) => void;
}) {
  // The undo is one transaction: when it fails nothing was removed, and the screen says so with «Thử lại» right here.
  const [failed, setFailed] = useState<"offline" | "server" | "busy" | null>(null);
  // It waits its turn beside another import of the company: said in words, one press at a time, the focus kept.
  const [undoing, setUndoing] = useState(false);
  const waiting = { disabled: undoing, focusableWhenDisabled: true, onClick: () => void run() };
  const words = (idle: string) => <span aria-live="polite">{undoing ? C.undoing : idle}</span>;
  // It comes up where «Áp» stood, under a finger that may still be pressing.
  const own = useOwnPress(undoing ? null : (failed ?? "undo"));
  async function run() {
    setUndoing(true);
    props.onUndoing(true);
    const r = await answer<{ keptCodes?: string[] }>(
      fetch(`/api/v1/imports/${props.id}/undo`, {
        method: "POST",
        headers: JSON_HEADERS,
        body: "{}",
      }),
    );
    setUndoing(false);
    props.onUndoing(false);
    if (r.status === 200) return (setFailed(null), props.onDone(r.body?.keptCodes ?? []));
    setFailed(r.status === 0 ? "offline" : isBusy(r) ? "busy" : "server");
  }
  const button = failed ? (
    <div role="alert" data-state="hoan-tac-loi" className="flex items-center gap-3">
      <p>{{ offline: C.undoOffline, busy: C.undoBusy, server: C.undoFailed }[failed]}</p>
      <Button variant="outline" size="sm" {...waiting}>
        {words(C.retry)}
      </Button>
    </div>
  ) : (
    <Button variant="outline" {...waiting}>
      {words(C.undo)}
    </Button>
  );
  return (
    <span className="contents" data-sends-out {...own.guard}>
      {button}
    </span>
  );
}

/** The company's last imports (viewImports); nothing is shown while there is none or the list cannot be read. */
function RecentImports() {
  const [rows, setRows] = useState<
    { id: string; fileName: string; status: string; createdCount: number; createdAt: string }[]
  >([]);
  // The list is one part of the screen: when it cannot be read, it says so and the file can still be chosen.
  const [failed, setFailed] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    void answer<typeof rows>(fetch("/api/v1/imports")).then((r) => {
      if (!live) return;
      setFailed(r.status !== 200 || !r.body);
      if (r.status === 200 && r.body) setRows(r.body);
    });
    return () => {
      live = false;
    };
  }, [tick]);
  if (failed)
    return (
      <div role="status" data-state="gan-day-loi" className="flex items-center gap-3 text-sm">
        <p>{C.recentFailed}</p>
        <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
          {C.retry}
        </Button>
      </div>
    );
  if (rows.length === 0) return null;
  return (
    <div className="flex flex-col gap-1 text-sm" data-state="gan-day">
      <p className="font-medium">{C.recent}</p>
      <ul className="flex flex-col gap-1">
        {rows.map((r) => (
          <li key={r.id} className="text-muted-foreground flex gap-3">
            <span className="text-foreground">{r.fileName}</span>
            <span>{C.rows(r.createdCount)}</span>
            <span>{r.status === "undone" ? C.undoneShort : formatDate(r.createdAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The price a bare number was read as, under the number: the only place that says it before the import is applied. It
 * takes a second line rather than being cut, a price cut short being another price.
 */
function ReadPrice({ value, isMultiplied }: { value: number; isMultiplied: boolean }) {
  return (
    <span
      data-gia-doc={isMultiplied ? "nhan" : "doc"}
      className={`block text-xs whitespace-normal ${isMultiplied ? "font-medium text-foreground" : "text-muted-foreground"}`}
    >
      {isMultiplied ? C.priceMultiplied(value) : C.priceRead(value)}
    </span>
  );
}

/** How many prices of the whole file were counted in thousands: the list draws the first fifty rows only. */
function MultipliedPrices({
  marked,
  rows,
}: {
  marked: MarkedTable;
  rows: readonly (readonly string[])[];
}) {
  const prices = marked.cells.flatMap((cells, r) =>
    marked.rows[r]?.fate === "skipped"
      ? []
      : marked.columns.flatMap((c) => {
          const cell = cells[c.index];
          const price = cell && priceShown(c.target, rows[r]?.[c.index] ?? "", cell);
          return price?.isMultiplied ? [price.value] : [];
        }),
  );
  if (prices.length === 0) return null;
  const [low, high] = prices.reduce(
    ([least, most], v) => [Math.min(least, v), Math.max(most, v)] as const,
    [Infinity, -Infinity] as const,
  );
  return (
    <p className="text-sm" data-state="gia-nhan">
      {C.multipliedSum(prices.length, low, high)}
    </p>
  );
}

/** Row NT-A, AC-7: how many cells hold a formula's error, and the rows they leave out (their unit code is one). */
function FormulaErrorLines({
  marked,
  rows,
  cellsLine = true,
}: {
  marked: MarkedTable;
  rows: readonly (readonly string[])[];
  cellsLine?: boolean;
}) {
  const errors = formulaErrorsOf(marked, rows);
  return (
    <>
      {cellsLine && errors.cells > 0 ? (
        <p className="text-muted-foreground text-sm" data-state="o-loi">
          {C.formulaErrors(errors.cells)}
        </p>
      ) : null}
      {errors.unitRows > 0 ? (
        <p className="text-muted-foreground text-sm" data-state="ma-loi">
          {C.errorUnitRows(errors.unitRows)}
        </p>
      ) : null}
    </>
  );
}
