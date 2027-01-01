"use client";

// The «Gửi cho khách» panel after roadmap row 16a (_acceptance/chep-cho-khach, decision 0078): no link any more. Each
// unit arrives with its public text already built on the server by the redaction rule (src/modules/sharing/public-unit.ts)
// and its photos chosen by the listings module's public photo rule; the panel shows exactly those, copies the text, takes
// the photos down on a computer, or — on a phone that shares files — opens the share sheet with both. The person picks
// the recipient in the chat app and presses send (SP-3). Nothing is written.
//
// Layout B′ (Hỏi-4, the owner's layout review of 11/12): each unit reads top to bottom — its line with «×», one box
// «Khách sẽ nhận» holding the photos and the text the customer gets, then the buttons for that box. One filled button
// per screen: on a computer «Chép tất cả»; on a phone each unit's «Gửi», since each card waits on its own press, and
// «Chép tất cả» steps back. The message sits beside «Chép tất cả», the only button that takes it; on a phone it folds
// to one line until opened.
import { CheckIcon, CopyIcon, DownloadIcon, PlusIcon, SendIcon, XIcon } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  useRecordLeave,
  type RecordLeave,
  type RecordView,
} from "@/components/candidate/data-region";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import { photoFileName, type PublicUnitField } from "../public-unit";
import { SEND_MAX_LISTINGS, SEND_MESSAGE_MAX } from "../send";
import { unitsMessage } from "../units-message";

import { COPY_COPY, defaultCopyMessage } from "./copy-text";
import { HeldBackNote } from "./held-back-note";
import { SendDraftContext, type SendDraft, type SendLane } from "./send-lane";

/** One unit as the panel lists it: what the sender recognises it by, and the public text built on the server. */
export interface CopyUnit {
  id: string;
  /** The unit's code, for the photos' alternative text. */
  code: string;
  /** For the sender only (the unit's code · building); never copied. */
  label: string;
  /** The public part, from the redaction rule; the only text of the unit that is copied or shared. */
  copyText: string;
  /** The fields left out of that text, for the sender to be told. */
  heldBack?: readonly PublicUnitField[] | undefined;
}

/** What the device offers; `navigator` fits, tests pass a fake. */
export type CopyDevice = {
  share?: (data: { text?: string; files?: File[] }) => Promise<void>;
  canShare?: (data: { files?: File[] }) => boolean;
  clipboard?: { writeText(text: string): Promise<void> };
};

export interface CopyPanelProps {
  units: readonly CopyUnit[];
  excluded: readonly { code: string; why: string }[];
  unitWord: string;
  onRemove(id: string): void;
  /** The photos that may go with the unit at `position`, already passed through the public photo rule. */
  loadPhotos?: (unitId: string, position: number) => Promise<File[]>;
  device?: CopyDevice;
  opening?: number;
  /** Another number each time the panel comes up, whatever brought it. */
  shows?: number;
  /** Another way to send the same units and the same message (row ZL-8). Without one the panel is the copy alone. */
  lane?: SendLane | null;
  /** The server has a newer text of this unit than the page. */
  onReplaceText?(id: string, copyText: string, heldBack?: readonly PublicUnitField[]): void;
}

type Way = "lane" | "copy";
const openWay = (lane: SendLane | null | undefined): Way => (lane?.opensFirst ? "lane" : "copy");

type ShownPhotos = { files: File[]; urls: string[] } | "loi";

/** Tells the record panel what leaving would drop. Drawn in the foot: the hook that builds the view runs outside it. */
function MessageLeave({ leave }: { leave: RecordLeave }) {
  useRecordLeave(leave);
  return null;
}

const probe = () => new File([new Uint8Array(1)], "probe.jpg", { type: "image/jpeg" });

export function useCopyPanel(props: CopyPanelProps): RecordView {
  const { units, excluded, unitWord: u } = props;
  const device: CopyDevice | undefined =
    props.device ?? (globalThis.navigator as unknown as CopyDevice | undefined);
  const [message, setMessage] = useState<string | null>(null);
  // The message «Chép tất cả» last put on the clipboard: only that button takes it, and only a copy that went through.
  const [taken, setTaken] = useState<string | null>(null);
  const [messageOpen, setMessageOpen] = useState(false);
  // Row ZL-8. The lane that stands open: decided when the panel opens, then the person's, so a connection lost on the way moves nobody.
  const [way, setWay] = useState<Way>(() => openWay(props.lane));
  // How many units the message was written over, and the message last put away for somebody else, which can be taken back.
  const [writtenOver, setWrittenOver] = useState(0);
  const [putAway, setPutAway] = useState<string | null>(null);
  const copyTab = useRef<HTMLButtonElement>(null);
  const ids = useId();
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<ReadonlySet<string>>(new Set());
  const [manual, setManual] = useState<string | null>(null);
  // What the panel draws of the unit photos: the files and their local addresses, in state so the row redraws.
  const [shown, setShown] = useState<ReadonlyMap<string, ShownPhotos>>(new Map());
  const [openedAt, setOpenedAt] = useState(props.opening ?? 0);
  if (openedAt !== (props.opening ?? 0)) {
    setOpenedAt(props.opening ?? 0);
    setMessage(null);
    setTaken(null);
    setMessageOpen(false);
    setWay(openWay(props.lane));
    setPutAway(null);
    setNotice(null);
    setCopied(new Set());
    setManual(null);
    // A new opening asks the photo rule again (AC-3): what was shown is let go, so a photo made Private since is never
    // drawn nor shared, and a load that failed before is tried again.
    setShown(new Map());
  }

  const canShareFiles = useMemo(() => {
    try {
      return !!device?.share && !!device.canShare?.({ files: [probe()] });
    } catch {
      return false;
    }
  }, [device]);

  // Photos load when the panel opens, so the share sheet opens inside the press, before any await. They are kept for
  // one opening only: the next opening loads them again from the public photo rule.
  const photos = useRef(new Map<string, File[] | "loi">());
  const photosOf = useRef(props.opening ?? 0);
  const key = units.map((x) => x.id).join(",");
  const opening = props.opening ?? 0;
  useEffect(() => {
    if (!props.loadPhotos) return;
    if (photosOf.current !== opening) {
      photosOf.current = opening;
      photos.current = new Map();
    }
    let live = true;
    units.forEach((x, i) => {
      if (photos.current.has(x.id)) return;
      props.loadPhotos!(x.id, i + 1).then(
        (files) => {
          if (!live) return;
          photos.current.set(x.id, files);
          const urls = files.map((f) => URL.createObjectURL(f));
          setShown((m) => new Map(m).set(x.id, { files, urls }));
        },
        () => {
          if (!live) return;
          photos.current.set(x.id, "loi");
          setShown((m) => new Map(m).set(x.id, "loi"));
        },
      );
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload when the set of units changes or the panel opens again; loadPhotos is a new function each render
  }, [key, opening]);

  const over = Math.max(0, units.length - SEND_MAX_LISTINGS);
  const sample = defaultCopyMessage(units.length, u);
  const greeting = message ?? sample;
  // Row NQ-B (decision:leave-unsaved-asks): copying or sending one unit leaves the message behind, so it still asks.
  const leave: RecordLeave = {
    dirty: message !== null && message !== sample && message !== taken,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: () => setMessage(null),
  };
  const all = unitsMessage(
    greeting,
    units.map((x) => x.copyText),
  );

  const edited = message !== null && message !== sample;
  function write(words: string) {
    setMessage(words);
    setWrittenOver(units.length);
  }
  // The end of a message comes to the function of the press: it asks what is written now, not what was then.
  const written = useRef(message);
  useLayoutEffect(() => void (written.current = message));
  function resetWords(only?: string) {
    const now = written.current;
    if (now === null || (only !== undefined && now !== only)) return;
    if (now !== sample) setPutAway(now);
    setMessage(null);
  }
  const draft: SendDraft = {
    opening: props.shows ?? opening,
    units: units.map(({ id, code, copyText, heldBack }) => ({ id, code, copyText, heldBack })),
    words: greeting,
    edited,
    setWords: write,
    resetWords,
    wordsField: (
      <section className="flex flex-col gap-2" data-slot="send-words">
        <Label htmlFor={`${ids}-words`}>{COPY_COPY.message}</Label>
        <Textarea
          id={`${ids}-words`}
          value={greeting}
          maxLength={SEND_MESSAGE_MAX}
          rows={2}
          onChange={(e) => write(e.target.value)}
        />
        {edited && writtenOver !== units.length ? (
          <div role="status" className="flex flex-wrap items-center gap-x-2 text-sm">
            <span>{COPY_COPY.countChanged(units.length, u)}</span>
            <TouchTarget phoneOnly>
              <Button type="button" variant="link" size="sm" onClick={() => resetWords()}>
                {COPY_COPY.useSample}
              </Button>
            </TouchTarget>
          </div>
        ) : null}
        {!edited && putAway !== null ? (
          <div>
            <TouchTarget phoneOnly>
              <Button type="button" variant="link" size="sm" onClick={() => write(putAway)}>
                {COPY_COPY.takeBack}
              </Button>
            </TouchTarget>
          </div>
        ) : null}
      </section>
    ),
    drop: props.onRemove,
    replaceText: (id, copyText, heldBack) => props.onReplaceText?.(id, copyText, heldBack),
    toCopy: () => {
      setWay("copy");
      // The button that was pressed goes with its lane.
      copyTab.current?.focus();
    },
  };

  function copy(text: string, ids: readonly string[], withMessage?: string) {
    const clip = device?.clipboard;
    if (!clip) {
      setManual(text);
      setNotice(COPY_COPY.copyBlocked);
      return;
    }
    clip.writeText(text).then(
      () => {
        setManual(null);
        setNotice(COPY_COPY.copied);
        setCopied((s) => new Set([...s, ...ids]));
        if (withMessage !== undefined) setTaken(withMessage);
      },
      () => {
        setManual(text);
        setNotice(COPY_COPY.copyBlocked);
      },
    );
  }

  /** The files of a unit named by its place in the send now: a unit above taken out with «×» moves it up (AC-3). */
  function atPlace(unit: CopyUnit, files: readonly File[]): File[] {
    const position = units.findIndex((x) => x.id === unit.id) + 1;
    return files.map((f, i) => {
      const name = photoFileName(position, i + 1);
      return f.name === name ? f : new File([f], name, { type: f.type });
    });
  }

  function share(unit: CopyUnit) {
    const loaded = photos.current.get(unit.id);
    const files = Array.isArray(loaded) ? atPlace(unit, loaded) : loaded;
    const withFiles = Array.isArray(files) && files.length > 0;
    // No await before this call: the share sheet needs the person's press.
    void device!.share!({
      text: unit.copyText,
      ...(withFiles ? { files } : {}),
    }).then(
      () => {
        setNotice(files === "loi" ? COPY_COPY.noPhotos : null);
        setCopied((s) => new Set([...s, unit.id]));
      },
      // Closed without sending: the panel stays as it was before the press (ST-inventory-share-cancelled).
      () => setNotice(files === "loi" ? COPY_COPY.noPhotos : null),
    );
  }

  function download(unit: CopyUnit) {
    const got = shown.get(unit.id);
    if (!got || got === "loi") return;
    atPlace(unit, got.files).forEach((f, i) => {
      const link = document.createElement("a");
      link.href = got.urls[i]!;
      link.download = f.name;
      link.click();
    });
  }

  const left =
    excluded.length > 0 ? (
      <p
        data-slot="send-excluded"
        className="bg-muted text-muted-foreground rounded-md px-3 py-2 text-xs"
      >
        {COPY_COPY.excludedNotice(excluded)}
      </p>
    ) : null;
  const { lane } = props;
  const copyBody: ReactNode = (
    <div data-slot="copy-panel" className="flex flex-col gap-4">
      {lane ? null : left}
      <section aria-labelledby="copy-units-heading" className="flex flex-col gap-2">
        <h3 id="copy-units-heading" className="text-sm font-semibold">
          {COPY_COPY.unitsHeading(units.length, u)}
        </h3>
        {over > 0 ? (
          <p className="text-destructive text-xs">{COPY_COPY.limit(SEND_MAX_LISTINGS, over, u)}</p>
        ) : null}
        <ItemGroup data-slot="copy-units">
          {units.map((x) => (
            <CopyUnitCard
              key={x.id}
              unit={x}
              unitWord={u}
              got={props.loadPhotos ? shown.get(x.id) : { files: [], urls: [] }}
              copied={copied.has(x.id)}
              canShareFiles={canShareFiles}
              onShare={() => share(x)}
              onCopy={() => copy(x.copyText, [x.id])}
              onDownload={() => download(x)}
              onRemove={() => props.onRemove(x.id)}
            />
          ))}
        </ItemGroup>
      </section>
      {notice ? (
        <p role="status" data-slot="copy-notice" className="text-sm">
          {notice}
        </p>
      ) : null}
      {manual ? (
        <p
          data-slot="copy-manual"
          className="text-muted-foreground text-xs whitespace-pre-line select-all"
        >
          {manual}
        </p>
      ) : null}
    </div>
  );

  // On a phone the message folds to one line until opened; on a computer it stays open.
  const showMessage = !canShareFiles || messageOpen || message !== null;
  const copyFooter: ReactNode = (
    <div className="border-border flex w-full flex-col gap-2 border-t">
      <MessageLeave leave={leave} />
      {/* The footer draws its button edge to edge; the message keeps the body's inset. */}
      <div className="flex flex-col gap-2 px-4 pt-3" data-slot="copy-message">
        {showMessage ? (
          <>
            <Label htmlFor="copy-message">{COPY_COPY.messageWithAll}</Label>
            <Textarea
              id="copy-message"
              value={greeting}
              maxLength={SEND_MESSAGE_MAX}
              rows={1}
              onChange={(e) => write(e.target.value)}
            />
          </>
        ) : (
          <div className="[&>button]:min-h-11">
            <Button variant="ghost" size="sm" onClick={() => setMessageOpen(true)}>
              <PlusIcon aria-hidden />
              {COPY_COPY.addMessage}
            </Button>
          </div>
        )}
      </div>
      <div className="[&>button]:min-h-11 md:[&>button]:min-h-9">
        <Button
          data-slot="copy-all"
          variant={canShareFiles ? "outline" : "default"}
          className="w-full"
          disabled={units.length === 0 || over > 0}
          onClick={() =>
            copy(
              all,
              units.map((x) => x.id),
              greeting,
            )
          }
        >
          <CopyIcon aria-hidden />
          {COPY_COPY.copyAll}
        </Button>
      </div>
    </div>
  );

  const title = COPY_COPY.panelTitle(units.length, u);
  if (!lane) return { title, mode: "draft", body: copyBody, footer: copyFooter };
  const body: ReactNode = (
    <SendDraftContext value={draft}>
      <Tabs
        value={way}
        onValueChange={(value) => setWay(value === "copy" ? "copy" : "lane")}
        data-slot="send-ways"
      >
        <div className="flex flex-col gap-4">
          {left}
          <div className="flex flex-col gap-2">
            <h3 id={`${ids}-via`} className="text-sm font-medium">
              {COPY_COPY.via}
            </h3>
            {/* The supplier's list keeps 7 px around a tab: 52 px of list leave a finger its 44. */}
            <div className="*:w-full max-md:*:h-13!">
              <TabsList aria-labelledby={`${ids}-via`}>
                <TabsTrigger value="lane">{lane.label}</TabsTrigger>
                <TabsTrigger value="copy" ref={copyTab}>
                  {COPY_COPY.copyLane}
                </TabsTrigger>
              </TabsList>
            </div>
          </div>
          <TabsContent value="lane">{lane.body}</TabsContent>
          <TabsContent value="copy">{copyBody}</TabsContent>
        </div>
      </Tabs>
    </SendDraftContext>
  );
  const footer: ReactNode =
    way === "copy" ? (
      copyFooter
    ) : (
      <SendDraftContext value={draft}>
        <div className="border-border w-full border-t px-4 py-3" data-slot="send-lane-foot">
          <MessageLeave leave={leave} />
          {lane.foot}
        </div>
      </SendDraftContext>
    );
  return { title, mode: "draft", body, footer };
}

/** One unit of the panel: its line for the sender, the box the customer gets, and the buttons for that box. */
function CopyUnitCard({
  unit: x,
  unitWord: u,
  got,
  copied,
  canShareFiles,
  onShare,
  onCopy,
  onDownload,
  onRemove,
}: {
  unit: CopyUnit;
  unitWord: string;
  got: ShownPhotos | undefined;
  copied: boolean;
  canShareFiles: boolean;
  onShare(): void;
  onCopy(): void;
  onDownload(): void;
  onRemove(): void;
}) {
  const n = got && got !== "loi" ? got.files.length : 0;
  return (
    // The group is a list (ItemGroup draws role="list"), so each unit is one of its items.
    <Item variant="outline" size="sm" data-slot="copy-unit" role="listitem">
      <ItemContent>
        <div className="flex flex-col gap-2">
          <div className="flex min-h-8 items-center gap-2">
            <div className="min-w-0 flex-1">
              <ItemTitle>{x.label}</ItemTitle>
            </div>
            {copied ? (
              <span
                className="text-muted-foreground flex items-center gap-1 text-xs"
                data-slot="copy-unit-done"
              >
                <CheckIcon aria-hidden className="size-3" />
                {COPY_COPY.done}
              </span>
            ) : null}
            <div className="[&>button]:size-11 md:[&>button]:size-8">
              <Button
                variant="ghost"
                size="icon"
                aria-label={COPY_COPY.removeLabel(x.code, u)}
                onClick={onRemove}
              >
                <XIcon aria-hidden />
              </Button>
            </div>
          </div>
          {/* The unit's line above is for the sender; only this box is copied or shared. */}
          <div className="border-border bg-muted/40 flex flex-col gap-2 rounded-md border p-2">
            <span className="text-muted-foreground text-xs">{COPY_COPY.preview}</span>
            {got === "loi" ? (
              <p className="text-muted-foreground text-xs">{COPY_COPY.noPhotos}</p>
            ) : got && n === 0 ? (
              <p className="text-muted-foreground text-xs" data-slot="copy-unit-no-photos">
                {COPY_COPY.noPhotosYet(u)}
              </p>
            ) : got ? (
              <div className="flex flex-wrap gap-1" data-slot="copy-unit-photos">
                {got.files.map((f, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- a local object URL of a file already in the page
                  <img
                    key={f.name}
                    src={got.urls[i]}
                    alt={COPY_COPY.photoAlt(i + 1, x.code, u)}
                    className="border-border h-12 w-16 rounded border object-cover"
                  />
                ))}
              </div>
            ) : null}
            <p data-slot="copy-unit-text" className="text-sm whitespace-pre-line">
              {x.copyText}
            </p>
          </div>
          <HeldBackNote heldBack={x.heldBack} />
          <div className="flex gap-2 [&>button]:min-h-11 md:[&>button]:min-h-8">
            {canShareFiles ? (
              <div className="flex-1 [&>button]:min-h-11">
                <Button size="sm" className="w-full" disabled={got === undefined} onClick={onShare}>
                  <SendIcon aria-hidden />
                  {got === undefined ? COPY_COPY.preparingPhotos : COPY_COPY.share}
                </Button>
              </div>
            ) : null}
            <Button size="sm" variant="outline" onClick={onCopy}>
              <CopyIcon aria-hidden />
              {canShareFiles ? COPY_COPY.copyOne : COPY_COPY.copyText}
            </Button>
            {!canShareFiles && n > 0 ? (
              <Button size="sm" variant="outline" onClick={onDownload}>
                <DownloadIcon aria-hidden />
                {COPY_COPY.downloadN(n)}
              </Button>
            ) : null}
          </div>
        </div>
      </ItemContent>
    </Item>
  );
}
