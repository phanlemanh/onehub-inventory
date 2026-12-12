"use client";
// Development-only copy of the row 14a call-mode prototype (unmerged branch claude/ghi-cuoc-goi-l14a) for row 14b
// (can-cu-tra-gia, S1-D): the «So giá» tab replaces the 14a preview of comparables. Layout B of 14a is unchanged. Laid over the
// real inventory screen of the sample company so the scope gate sees the width beside the grid. Mock data, no write:
// «Lưu cuộc gọi» only says what the real save would send. The production build answers this route «not found».
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ConceptCode } from "@/generated/labels";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import {
  label,
  formatRatePercent,
  parseRatePercent,
  OWN_RATE_MAX,
  OWN_RATE_STEP,
} from "@/modules/company-config";
import { COMPLETENESS_PARTS, priceAsksAgain, readPrice } from "@/modules/listings";

import {
  CALL_TWO_COLUMNS_FROM,
  LAST_CALL,
  NOTE_LIMIT,
  SAMPLE_CALL,
  SAMPLE_CALL_COMPLETE,
  SUGGESTIONS,
  callWidth,
  feeLines,
  netOf,
  priceForNet,
  type CallLayout,
  type CallState,
  type Inclusion,
} from "../ghi-cuoc-goi/call-proto-data";
import { CallBody, LAYOUT_NAMES } from "../ghi-cuoc-goi/layouts-proto";

import { SoGiaCompactGon, SoGiaTabGon } from "./so-gia-gon";
import { SoGiaCompact, SoGiaTab, readFloor, type SoGiaState } from "./so-gia-proto";

const w = (code: ConceptCode) => label(code);
const FEE_CONCEPT: Record<string, ConceptCode> = {
  pit: "PersonalIncomeTax",
  registration: "RegistrationFee",
  brokerage: "BrokerageFee",
};

type Choice = "lower" | "keep" | "deal" | "no-answer";
type Deal = "deposit" | "sold-here" | "sold-elsewhere";
const CHOICES: readonly { id: Choice; key: string; text: string }[] = [
  { id: "lower", key: "H", text: w("OwnerCallPriceLowered") },
  { id: "keep", key: "G", text: w("OwnerCallPriceKept") },
  { id: "deal", key: "B", text: `${w("OwnerCallDeposited")} / bán` },
  { id: "no-answer", key: "K", text: w("OwnerCallNoAnswer") },
];
const DEALS: readonly { id: Deal; text: () => string }[] = [
  { id: "deposit", text: () => w("OwnerCallDeposited") },
  { id: "sold-here", text: () => `${w("Company")} mình bán` },
  { id: "sold-elsewhere", text: () => w("WithdrawnSoldElsewhere") },
];
type Part = "furnished" | "legalStatus" | "financing" | "occupantType";
const PART_OPTIONS: Record<Part, readonly { value: string; text: () => string }[]> = {
  furnished: [
    { value: "Furnished", text: () => w("FurnishedFull") },
    { value: "Partially", text: () => w("FurnishedPartial") },
    { value: "Unfurnished", text: () => w("FurnishedNone") },
  ],
  legalStatus: SUGGESTIONS.legalStatus.map((s) => ({ value: s, text: () => s })),
  financing: SUGGESTIONS.financing.map((s) => ({ value: s, text: () => s })),
  occupantType: [
    { value: "Owner", text: () => w("OccupantOwner") },
    { value: "Tenant", text: () => w("OccupantTenant") },
    { value: "Vacant", text: () => w("OccupantVacant") },
  ],
};
const PART_CONCEPT: Record<Part | "listPrice", ConceptCode> = {
  listPrice: "ListPrice",
  furnished: "Furnished",
  legalStatus: "LegalStatus",
  financing: "Financing",
  occupantType: "OccupantType",
};
const FREE_TEXT: readonly Part[] = ["legalStatus", "financing"];

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA");

/** Where the work area is: the panel stands at its right edge, under the top bar, like the record. */
function useWorkArea() {
  const [box, setBox] = useState({ width: 0, right: 0, top: 0 });
  useEffect(() => {
    const read = () => {
      const area = document.querySelector('[data-slot="sidebar-inset"]')?.getBoundingClientRect();
      const bar = document
        .querySelector('[data-slot="app-shell-top-bar"]')
        ?.getBoundingClientRect();
      const width = area ? area.width : window.innerWidth;
      setBox({
        width,
        right: area ? window.innerWidth - area.right : 0,
        top: bar ? bar.bottom : (area?.top ?? 0),
      });
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return box;
}

function Group({
  title,
  hint,
  children,
  slot,
  quiet = false,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  slot: string;
  /** Inside a tab of the same name the heading is read by screen readers only. */
  quiet?: boolean;
}) {
  return (
    <section data-slot={slot} aria-label={title} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className={quiet ? "sr-only" : "text-sm font-semibold"}>{title}</h3>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </section>
  );
}

function Key({ children }: { children: ReactNode }) {
  return <kbd className="rounded border px-1 text-xs text-muted-foreground">{children}</kbd>;
}

export function CallModeProto14b({
  state,
  layout,
  soGia,
  soGiaLayout = "cu",
}: {
  state: CallState;
  layout: CallLayout;
  soGia: SoGiaState;
  /** «cu»: the first layout of the tab; «gon»: the denser one proposed on 12/12. */
  soGiaLayout?: "cu" | "gon";
}) {
  const unit = state === "du" ? SAMPLE_CALL_COMPLETE : SAMPLE_CALL;
  const area = useWorkArea();
  const width = callWidth(area.width);
  const twoColumns = width >= CALL_TWO_COLUMNS_FROM;

  const [inclusion, setInclusion] = useState<Inclusion>(unit.inclusion);
  const [brokerageText, setBrokerageText] = useState("1");
  const brokerage = (() => {
    const bp = parseRatePercent(brokerageText);
    return bp !== null && bp >= 0 && bp <= OWN_RATE_MAX && bp % OWN_RATE_STEP === 0 ? bp : null;
  })();
  const [grossText, setGrossText] = useState(
    state === "hoi-lai" ? "3,5 tỷ" : formatMoneyPrecise(unit.listPrice),
  );
  const [netText, setNetText] = useState("");
  const [from, setFrom] = useState<"gross" | "net">("gross");

  const [choice, setChoice] = useState<Choice | null>(
    state === "hoi-lai" ? "lower" : state === "loi" ? "keep" : null,
  );
  const [deal, setDeal] = useState<Deal | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [parts, setParts] = useState<Partial<Record<Part, string>>>({});
  const [note, setNote] = useState(
    state === "loi" || state === "bo"
      ? "Chủ hẹn gọi lại sau 18 giờ, muốn giữ giá tới cuối tháng."
      : "",
  );
  const [problem, setProblem] = useState<string | null>(
    state === "hoi-lai"
      ? "Giá đổi −24,7% — quá 20%. Đúng giá này chứ?"
      : state === "loi"
        ? "Chưa lưu — mất kết nối mạng. Mọi thứ đã nhập vẫn giữ trên màn; có mạng lại thì bấm «Lưu cuộc gọi»."
        : null,
  );
  const [asking, setAsking] = useState(state === "bo");
  const [saved, setSaved] = useState<string | null>(null);
  const [floorText, setFloorText] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state === "dang-goi" || state === "du") resultRef.current?.focus();
  }, [state]);

  // The two-way sum: the side typed last drives the other.
  const gross = from === "gross" ? readPrice(grossText) : null;
  const net = from === "net" ? readPrice(netText) : null;
  const sumPrice =
    brokerage === null
      ? null
      : from === "gross"
        ? gross?.ok
          ? gross.value
          : null
        : net?.ok
          ? priceForNet(net.value, inclusion, brokerage)
          : null;
  const sumNet =
    brokerage === null || sumPrice === null ? null : netOf(sumPrice, inclusion, brokerage);

  const missing = COMPLETENESS_PARTS.filter((p) => p !== "listPrice" && !unit[p]) as Part[];
  const dirty = choice !== null || note.trim() !== "" || Object.keys(parts).length > 0;
  // One source for the new price (proposal 2 of the layout review): «Giá mới» is the asking price of «Tính giá».
  const priceText =
    from === "gross" ? grossText : sumPrice === null ? "" : formatMoneyPrecise(sumPrice);
  const lowerRead = readPrice(priceText);

  const pickChoice = (next: Choice) => {
    setChoice((now) => (now === next ? null : next));
    setProblem(null);
  };

  const floorRead = readFloor(floorText);
  const save = () => {
    if (floorRead && !floorRead.ok && choice !== "no-answer") return setProblem(floorRead.why);
    if (!choice) return setProblem("Chọn một kết quả cuộc gọi (H, G, B hay K) rồi lưu.");
    if (
      choice === "lower" &&
      lowerRead.ok &&
      !problem &&
      priceAsksAgain(unit.listPrice, lowerRead.value)
    )
      return setProblem(`Giá đổi quá 20%. Đúng giá này chứ?`);
    setProblem(null);
    setSaved(
      `Bản mẫu: «Lưu cuộc gọi» sẽ gửi một thay đổi «call» — kết quả «${CHOICES.find((c) => c.id === choice)!.text}»` +
        `${Object.keys(parts).length ? `, ${Object.keys(parts).length} mục còn thiếu` : ""}${note.trim() ? ", ghi chú" : ""}${floorRead?.ok && choice !== "no-answer" ? `, giá đáy ${formatMoneyPrecise(floorRead.value)} đ về tay nói hôm nay` : ""}. Không ghi gì ở đây.`,
    );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey && (e.code === "Digit1" || e.code === "Digit2")) {
      e.preventDefault();
      setInclusion(e.code === "Digit1" ? "Included" : "Excluded");
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      save();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      if (dirty) setAsking(true);
      return;
    }
    if (isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;
    const group = (e.target as HTMLElement).closest<HTMLElement>("[data-part]");
    if (group && /^[1-9]$/.test(e.key)) {
      const part = group.dataset["part"] as Part;
      const option = PART_OPTIONS[part][Number(e.key) - 1];
      if (option) setParts((p) => ({ ...p, [part]: option.value }));
      return;
    }
    if (group && (e.key === "Delete" || e.key === "Backspace")) {
      const part = group.dataset["part"] as Part;
      setParts(({ [part]: _gone, ...rest }) => rest);
      return;
    }
    const inResult = (e.target as HTMLElement).closest('[data-slot="call-result"]');
    if (inResult && choice === "deal" && /^[1-3]$/.test(e.key)) {
      setDeal(DEALS[Number(e.key) - 1]!.id);
      return;
    }
    const hit = CHOICES.find((c) => c.key.toLowerCase() === e.key.toLowerCase());
    if (hit) {
      e.preventDefault();
      pickChoice(hit.id);
    }
  };

  // The head facts, each a label over its value, read at a glance before the call (layout review: split the dotted line).
  const facts: readonly { name: string; value: string }[] = [
    {
      name: w("ListPrice"),
      value: `${formatMoney(unit.listPrice)} · ${w(unit.inclusion === "Included" ? "FeeIncluded" : "FeeExcluded")}`,
    },
    { name: "Lên bảng", value: `${unit.daysOnBoard} ngày` },
    { name: "Đổi giá", value: `${unit.priceSetDaysAgo} ngày trước` },
    {
      name: "Xác nhận",
      value: unit.confirmedDaysAgo === null ? "chưa" : `${unit.confirmedDaysAgo} ngày trước`,
    },
    { name: w("Completeness"), value: `${5 - missing.length}/5` },
  ];
  const lastCallText = CHOICES.find((c) => c.id === LAST_CALL.result)!.text;

  const priceBlock = (
    <Group
      slot="call-price"
      title="Tính giá"
      hint="để nói với chủ · không lưu"
      quiet={layout === "a" || layout === "b"}
    >
      <div role="group" aria-label={w("FeeInclusion")} className="grid grid-cols-2 gap-2">
        {(["Included", "Excluded"] as const).map((v, i) => (
          <Button
            key={v}
            type="button"
            size="sm"
            variant={inclusion === v ? "secondary" : "outline"}
            aria-pressed={inclusion === v}
            aria-keyshortcuts={`Alt+${i + 1}`}
            onClick={() => setInclusion(v)}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span>{w(v === "Included" ? "FeeIncluded" : "FeeExcluded")}</span>
              <span className="text-xs opacity-70">Alt {i + 1}</span>
            </span>
          </Button>
        ))}
      </div>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">Giá chủ báo</span>
        <Input
          inputMode="decimal"
          autoComplete="off"
          value={
            from === "gross" ? grossText : sumPrice === null ? "" : formatMoneyPrecise(sumPrice)
          }
          onChange={(e) => {
            setFrom("gross");
            setGrossText(e.target.value);
            setProblem(null);
          }}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">{w("NetToSeller")}</span>
        <Input
          inputMode="decimal"
          autoComplete="off"
          value={from === "net" ? netText : sumNet === null ? "" : formatMoneyPrecise(sumNet)}
          onChange={(e) => {
            setFrom("net");
            setNetText(e.target.value);
          }}
        />
        {from === "net" && sumPrice !== null ? (
          <span className="text-xs text-muted-foreground">
            Giá chủ báo làm tròn lên một triệu: {formatMoneyPrecise(sumPrice)}
          </span>
        ) : null}
      </label>
      <label className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{w("BrokerageFee")} %</span>
        <span className="w-20">
          <Input
            inputMode="decimal"
            aria-invalid={brokerage === null}
            value={brokerageText}
            onChange={(e) => setBrokerageText(e.target.value)}
          />
        </span>
      </label>
      {brokerage === null ? (
        <p className="text-xs text-destructive">Môi giới từ 0 đến 5 %, bước 0,1.</p>
      ) : sumPrice !== null ? (
        <ul
          data-slot="call-fee-lines"
          className="flex flex-col gap-0.5 text-xs text-muted-foreground"
        >
          {feeLines(sumPrice, inclusion, brokerage).map((l) => (
            <li key={l.code} className="flex justify-between gap-2 tabular-nums">
              <span>
                {w(FEE_CONCEPT[l.code] ?? "BrokerageFee")} {formatRatePercent(l.rateBasisPoints)} %
              </span>
              <span>−{formatMoneyPrecise(l.amount)}</span>
            </li>
          ))}
          {inclusion === "Excluded" ? <li>{w("FeeExcluded")}: về tay bằng giá chủ báo.</li> : null}
        </ul>
      ) : null}
    </Group>
  );

  const resultBlock = (
    <div
      ref={resultRef}
      tabIndex={-1}
      data-slot="call-result"
      role="group"
      aria-label="Kết quả cuộc gọi"
      className="flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <h3 className="text-sm font-semibold">Kết quả cuộc gọi</h3>
      <div
        className={
          layout === "b" && twoColumns ? "grid grid-cols-4 gap-2" : "grid grid-cols-2 gap-2"
        }
      >
        {CHOICES.map((c) => (
          <Button
            key={c.id}
            type="button"
            variant={choice === c.id ? "default" : "outline"}
            aria-pressed={choice === c.id}
            aria-keyshortcuts={c.key}
            onClick={() => pickChoice(c.id)}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span>{c.text}</span>
              <span className="text-xs opacity-70">{c.key}</span>
            </span>
          </Button>
        ))}
      </div>
      {choice === "lower" ? (
        <label className="flex flex-col gap-1 text-sm">
          <span className="flex items-baseline justify-between gap-2">
            <span className="text-muted-foreground">Giá mới</span>
            <span className="text-xs text-muted-foreground">cùng số với Giá chủ báo</span>
          </span>
          <Input
            inputMode="decimal"
            autoComplete="off"
            placeholder="Gõ như 4,65 tỷ hoặc 950 triệu"
            value={priceText}
            onChange={(e) => {
              setFrom("gross");
              setGrossText(e.target.value);
              setProblem(null);
            }}
          />
          <span data-slot="price-read" className="text-xs text-muted-foreground">
            {priceText.trim() === ""
              ? "Gõ như 4,65 tỷ hoặc 950 triệu"
              : lowerRead.ok
                ? `Hiểu là ${formatMoney(lowerRead.value)} · trước ${formatMoney(unit.listPrice)} · ${(((lowerRead.value - unit.listPrice) / unit.listPrice) * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1, signDisplay: "always" })}%`
                : `Chưa hiểu «${priceText.trim()}»`}
          </span>
        </label>
      ) : null}
      {choice === "deal" ? (
        <div className="flex flex-col gap-1.5">
          {DEALS.map((d, i) => (
            <Button
              key={d.id}
              type="button"
              size="sm"
              variant={deal === d.id ? "default" : "outline"}
              aria-pressed={deal === d.id}
              onClick={() => setDeal(d.id)}
            >
              <span className="flex w-full items-center justify-between">
                <span>
                  {i + 1}. {d.text()}
                </span>
              </span>
            </Button>
          ))}
        </div>
      ) : null}
      {choice === "no-answer" ? (
        <p className="text-xs text-muted-foreground">
          Ghi một dòng cuộc gọi; không đổi gì của căn, không tính là đã xác nhận (Hỏi-1).
        </p>
      ) : null}
    </div>
  );

  const missingBlock = (
    <Group
      slot="call-missing"
      title="Còn thiếu"
      hint={missing.length ? "Tab giữa nhóm · số để chọn" : undefined}
    >
      {missing.length === 0 ? (
        <p className="text-sm text-muted-foreground">Đã đủ năm mục.</p>
      ) : (
        missing.map((part) => (
          <div
            key={part}
            data-part={part}
            tabIndex={0}
            role="group"
            aria-label={w(PART_CONCEPT[part])}
            className="flex flex-col gap-1.5 rounded-md p-1 outline-none focus-within:ring-2 focus-within:ring-ring"
          >
            <span className="text-xs text-muted-foreground">{w(PART_CONCEPT[part])}</span>
            <div className="flex flex-wrap gap-1.5">
              {PART_OPTIONS[part].map((o, i) => (
                <Button
                  key={o.value}
                  type="button"
                  size="xs"
                  tabIndex={-1}
                  variant={parts[part] === o.value ? "default" : "outline"}
                  aria-pressed={parts[part] === o.value}
                  onClick={() => setParts((p) => ({ ...p, [part]: o.value }))}
                >
                  {i + 1}. {o.text()}
                </Button>
              ))}
            </div>
            {FREE_TEXT.includes(part) ? (
              <Input
                tabIndex={-1}
                maxLength={200}
                placeholder="hoặc gõ"
                value={parts[part] ?? ""}
                onChange={(e) => setParts((p) => ({ ...p, [part]: e.target.value }))}
              />
            ) : null}
          </div>
        ))
      )}
    </Group>
  );

  // Pinned above the action bar (proposal 3 of the layout review): two lines, four while the cursor is in it.
  const noteBlock = (
    <Group
      slot="call-note"
      title="Ghi chú cuộc gọi"
      hint={`${note.length}/${NOTE_LIMIT} · chỉ người xem được số chủ nhà đọc`}
    >
      <Textarea
        rows={noteOpen || note.length > 80 ? 4 : 2}
        maxLength={NOTE_LIMIT}
        value={note}
        onFocus={() => setNoteOpen(true)}
        onBlur={() => setNoteOpen(false)}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Chủ nói gì cần nhớ cho lần gọi sau"
      />
    </Group>
  );

  // Row 14b: the «So giá» tab — the owner's floor price, then the units of the same kind in the building, in net to
  // seller. The floor field is locked when the call result is OwnerCallNoAnswer.
  const currentNet = brokerage === null ? null : netOf(unit.listPrice, inclusion, brokerage);
  const soGiaProps = {
    state: soGia,
    currentNet,
    floorText,
    onFloorText: setFloorText,
    locked: choice === "no-answer",
  };
  const compareBlock =
    soGiaLayout === "gon" ? <SoGiaTabGon {...soGiaProps} /> : <SoGiaTab {...soGiaProps} />;
  const compareCompact =
    soGiaLayout === "gon" ? (
      <SoGiaCompactGon state={soGia} currentNet={currentNet} />
    ) : (
      <SoGiaCompact state={soGia} currentNet={currentNet} />
    );

  // The missing parts as one row each, label beside its choices (layouts A, B and C: shorter than the stacked groups).
  const missingRows = (
    <Group
      slot="call-missing"
      title="Còn thiếu"
      quiet={layout === "b"}
      hint={missing.length ? "Tab giữa dòng · số để chọn" : undefined}
    >
      {missing.length === 0 ? (
        <p className="text-sm text-muted-foreground">Đã đủ năm mục.</p>
      ) : (
        <div className="flex flex-col">
          {missing.map((part) => (
            <div
              key={part}
              data-part={part}
              tabIndex={0}
              role="group"
              aria-label={w(PART_CONCEPT[part])}
              className="flex items-start gap-3 rounded-md border-t py-2 outline-none first:border-t-0 focus-within:ring-2 focus-within:ring-ring"
            >
              <span className="w-20 shrink-0 pt-1 text-xs text-muted-foreground">
                {w(PART_CONCEPT[part])}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                {PART_OPTIONS[part].map((o, i) => (
                  <Button
                    key={o.value}
                    type="button"
                    size="xs"
                    tabIndex={-1}
                    variant={parts[part] === o.value ? "default" : "outline"}
                    aria-pressed={parts[part] === o.value}
                    onClick={() => setParts((p) => ({ ...p, [part]: o.value }))}
                  >
                    {i + 1}. {o.text()}
                  </Button>
                ))}
                {FREE_TEXT.includes(part) ? (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    tabIndex={-1}
                    onClick={() => setParts((p) => ({ ...p, [part]: "" }))}
                  >
                    Gõ khác…
                  </Button>
                ) : null}
                {FREE_TEXT.includes(part) &&
                parts[part] !== undefined &&
                !PART_OPTIONS[part].some((o) => o.value === parts[part]) ? (
                  <Input
                    autoFocus
                    maxLength={200}
                    placeholder="Gõ như chủ nói"
                    value={parts[part] ?? ""}
                    onChange={(e) => setParts((p) => ({ ...p, [part]: e.target.value }))}
                  />
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </Group>
  );

  if (area.width === 0) return null;
  return (
    <div
      data-slot="record-panel"
      data-record-mode="call"
      data-call-width={width}
      data-call-columns={twoColumns ? 2 : 1}
      role="dialog"
      aria-label={`${w("RecordOwnerCall")} · ${unit.unitName}`}
      style={
        {
          "--call-w": `${width}px`,
          "--call-right": `${area.right}px`,
          "--call-top": `${area.top}px`,
        } as CSSProperties
      }
      className="fixed top-(--call-top) right-(--call-right) bottom-0 z-50 flex w-(--call-w) flex-col border-l bg-popover text-sm text-popover-foreground shadow-record-float"
      onKeyDown={onKeyDown}
    >
      <header className="flex flex-col gap-2 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold">{unit.unitName}</h2>
          <Badge variant="primary-light">{w("RecordOwnerCall")}</Badge>
          <Badge variant="warning-light" size="sm">
            Bản mẫu · {LAYOUT_NAMES[layout]}
          </Badge>
        </div>
        <dl data-slot="call-facts" className="flex flex-wrap gap-x-5 gap-y-1">
          {facts.map((f) => (
            <div key={f.name} className="flex flex-col">
              <dt className="text-xs text-muted-foreground">{f.name}</dt>
              <dd className="text-sm font-medium tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
        <p
          data-slot="call-last"
          className="flex min-w-0 items-baseline gap-2 rounded-md bg-muted px-2.5 py-1.5 text-xs"
        >
          <span className="shrink-0 font-medium">Gọi lần trước</span>
          <span className="shrink-0 text-muted-foreground">
            {LAST_CALL.daysAgo} ngày trước · {lastCallText}
          </span>
          <span className="truncate">«{LAST_CALL.note}»</span>
        </p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <CallBody
          layout={layout}
          price={priceBlock}
          compare={compareBlock}
          compareCompact={compareCompact}
          result={resultBlock}
          missing={missingBlock}
          missingRows={missingRows}
          missingCount={missing.length}
          twoColumns={twoColumns}
          showCompareNow
        />
      </div>
      <footer className="flex flex-col gap-3 border-t p-4">
        {noteBlock}
        {problem ? (
          <p
            role="status"
            data-slot="call-problem"
            className={
              problem.includes("Đúng giá này")
                ? "rounded-md border border-warning/15 bg-warning/10 px-2.5 py-1.5 text-sm text-warning-foreground dark:border-warning/25 dark:bg-warning/15 dark:text-warning"
                : "text-sm text-destructive"
            }
          >
            {problem}
          </p>
        ) : null}
        {saved ? (
          <p role="status" className="text-sm text-muted-foreground">
            {saved}
          </p>
        ) : null}
        <div className="flex items-center justify-end gap-2">
          <span className="me-auto hidden text-xs text-muted-foreground md:inline">
            <Key>H</Key> <Key>G</Key> <Key>B</Key> <Key>K</Key> kết quả · <Key>⌘ Enter</Key> lưu
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={() => (dirty ? setAsking(true) : undefined)}
          >
            Thôi
          </Button>
          <Button type="button" onClick={save}>
            {problem?.includes("Đúng giá này") ? "Đúng, lưu giá này" : "Lưu cuộc gọi"}
          </Button>
        </div>
      </footer>
      <Dialog open={asking} onOpenChange={(next) => (next ? undefined : setAsking(false))}>
        <DialogContent showCloseButton={false} role="alertdialog">
          <DialogHeader>
            <DialogTitle>{w("DiscardChanges")}?</DialogTitle>
            <DialogDescription>
              Kết quả, các mục đã chọn và ghi chú của cuộc gọi này chưa lưu.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="destructive" onClick={() => setAsking(false)}>
              {w("DiscardChanges")}
            </Button>
            <Button type="button" autoFocus onClick={() => setAsking(false)}>
              {w("StayInDialog")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
