"use client";

// /proto/khoa-nguoi-ban-giao: the clickable build of row 18a's handover screen and its dialog for Gate 1.5 (Hỏi-5 of
// _acceptance/khoa-nguoi-ban-giao). Made-up people only («[Tên]»), no database; every press changes local state.
// Development only and removed before the evidence gate; the real screen lands at /settings/handover in S3.
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";

import { FramedList, ListFace } from "@/components/candidate/framed-list";
import { FieldMissing, FormDialog, type Missing } from "@/components/candidate/form-dialog";
import { Badge } from "@/components/reui/badge";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import { Button } from "@/components/ui/button";
import { label } from "@/modules/company-config";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LA = label("ListAgent");
const BA = label("BuyerAgent");

const COPY = {
  screen: label("Settings"),
  title: "Bàn giao",
  count: (n: number) => (n ? `${n} người đã khoá còn giữ căn hay khách` : "Không ai đang chờ"),
  waiting: (listings: number, contacts: number) =>
    [listings ? `${listings} căn` : "", contacts ? `${contacts} khách` : ""]
      .filter(Boolean)
      .join(" · "),
  done: (to: string, at: string) => `Đã bàn giao cho ${to} · ${at}`,
  locked: "Đã khoá",
  handOver: "Bàn giao",
  undo: "Hoàn tác",
  dialogDescription: (name: string) =>
    `${name} đã bị khoá. Chọn người đang làm sẽ giữ căn và khách của họ. Làm sai thì hoàn tác được.`,
  // The real screen takes its own labels in S3 (plan task 1); the prototype borrows the word to show the same text.
  listingsTo: `${label("RecipientName")} căn`,
  listingsToHint: `Chỉ ${LA} đang làm.`,
  contactsTo: `${label("RecipientName")} khách`,
  pick: "Chọn người",
  missingListings: "Chọn người nhận căn.",
  missingContacts: "Chọn người nhận khách.",
  noListAgent: `${label("Company")} chưa có ${LA} nào đang làm. Mời hoặc mở khoá một ${LA} trước.`,
  preview: (listings: number, a: string, contacts: number, b: string) =>
    [listings ? `${listings} căn cho ${a}` : "", contacts ? `${contacts} khách cho ${b}` : ""]
      .filter(Boolean)
      .join(" và "),
  previewLead: "Sẽ chuyển",
  previewWaiting: (what: string) => `Sẽ chuyển ${what}. Chọn người nhận để xem trước.`,
  busy: "Đang bàn giao…",
  emptyTitle: "Không ai đang chờ bàn giao",
  emptyWhy: "Người bị khoá mà còn giữ căn hay khách sẽ hiện ở đây.",
  kept: (n: number) => `${n} mục đã đổi sau bàn giao, giữ nguyên`,
  states: "Prototype states",
} as const;

type Person = { id: string; name: string; listAgent: boolean };
type Row = {
  id: string;
  name: string;
  listings: number;
  contacts: number;
  done: { to: string; at: string; kept: number } | null;
};

const PEOPLE: readonly Person[] = [
  { id: "a", name: "[Tên A]", listAgent: true },
  { id: "b", name: "[Tên B]", listAgent: false },
  { id: "c", name: "[Tên C]", listAgent: true },
  { id: "d", name: "[Tên D]", listAgent: false },
];

const START: readonly Row[] = [
  { id: "x", name: "[Tên X]", listings: 12, contacts: 30, done: null },
  { id: "y", name: "[Tên Y]", listings: 0, contacts: 5, done: null },
  {
    id: "z",
    name: "[Tên Z]",
    listings: 3,
    contacts: 4,
    done: { to: "[Tên A]", at: "13/12 20:05", kept: 1 },
  },
];

const STATES = ["ready", "loading", "empty", "error", "forbidden", "no-list-agent"] as const;
type State = (typeof STATES)[number];

/** The handover screen with a state picker on top, so every row of the spec's state table can be opened by address. */
export function HandoverProto() {
  const router = useRouter();
  const query = useSearchParams();
  const state = (STATES.find((s) => s === query.get("state")) ?? "ready") as State;
  // ?dialog=filled opens the first row's dialog with both recipients chosen, for the gate card's pictures.
  const filled = query.get("dialog") === "filled";
  const [rows, setRows] = useState<readonly Row[]>(START);
  const [note, setNote] = useState<string | null>(null);
  const people = state === "no-list-agent" ? PEOPLE.filter((p) => !p.listAgent) : PEOPLE;

  function handedOver(rowId: string, to: string) {
    setRows((all) =>
      all.map((r) => (r.id === rowId ? { ...r, done: { to, at: "14/12 09:30", kept: 0 } } : r)),
    );
    setNote(null);
  }

  function undo(row: Row) {
    setRows((all) => all.map((r) => (r.id === row.id ? { ...r, done: null } : r)));
    setNote(row.done && row.done.kept > 0 ? COPY.kept(row.done.kept) : null);
  }

  // ?view=members draws direction B of the screen proof: no screen of its own, the dialog opens from the members list.
  if (query.get("view") === "members") return <MembersDirection people={people} filled={filled} />;

  const shown = state === "empty" ? [] : rows;
  return (
    <>
      <PageHeader title={`${COPY.screen} › ${COPY.title}`} />
      <nav aria-label={COPY.states} className="flex flex-wrap gap-2" data-slot="proto-options">
        {STATES.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={s === state ? "default" : "outline"}
            onClick={() => router.replace(`?state=${s}`)}
          >
            {s}
          </Button>
        ))}
      </nav>
      {note ? (
        <p role="status" className="text-sm text-muted-foreground" data-slot="handover-note">
          {note}
        </p>
      ) : null}
      {state === "forbidden" ? (
        <PageState kind="forbidden" homeHref="/" />
      ) : state === "error" ? (
        <PageState kind="error" onRetry={() => router.replace("?state=ready")} />
      ) : (
        <FramedList
          slot="handover-frame"
          title={COPY.title}
          count={state === "loading" ? undefined : COPY.count(shown.filter((r) => !r.done).length)}
          waiting={state === "loading" ? 3 : undefined}
          empty={{ title: COPY.emptyTitle, why: COPY.emptyWhy }}
          rows={
            state === "loading"
              ? []
              : shown.map((r) => ({
                  id: r.id,
                  data: { "data-handover": r.name },
                  main: (
                    <ListFace
                      name={r.name}
                      sub={
                        r.done
                          ? COPY.done(r.done.to, r.done.at)
                          : COPY.waiting(r.listings, r.contacts)
                      }
                    />
                  ),
                  tags: <Badge variant="outline">{COPY.locked}</Badge>,
                  control: r.done ? (
                    <Button variant="outline" size="sm" onClick={() => undo(r)}>
                      {COPY.undo}
                    </Button>
                  ) : (
                    <HandoverDialog
                      row={r}
                      people={people}
                      onDone={handedOver}
                      filled={filled && r.id === START[0]?.id}
                    />
                  ),
                }))
          }
        />
      )}
    </>
  );
}

const MEMBERS: readonly { id: string; name: string; roles: string; row: Row | null }[] = [
  { id: "a", name: "[Tên A]", roles: LA, row: null },
  { id: "b", name: "[Tên B]", roles: BA, row: null },
  { id: "x", name: "[Tên X]", roles: `${LA} · ${BA}`, row: START[0] ?? null },
  { id: "y", name: "[Tên Y]", roles: BA, row: START[1] ?? null },
];

/** Direction B: the members list itself carries «Bàn giao» on a locked person's row; no screen of its own. */
function MembersDirection({ people, filled }: { people: readonly Person[]; filled: boolean }) {
  return (
    <>
      <PageHeader title={`${COPY.screen} › ${label("Member")}`} />
      <FramedList
        slot="members-direction"
        title={label("Member")}
        count={`${MEMBERS.length} người`}
        empty={{ title: COPY.emptyTitle, why: COPY.emptyWhy }}
        rows={MEMBERS.map((m) => ({
          id: m.id,
          main: (
            <ListFace
              name={m.name}
              sub={
                m.row
                  ? `${m.roles} · còn giữ ${COPY.waiting(m.row.listings, m.row.contacts)}`
                  : m.roles
              }
            />
          ),
          tags: m.row ? <Badge variant="outline">{COPY.locked}</Badge> : undefined,
          control: m.row ? (
            <HandoverDialog
              row={m.row}
              people={people}
              onDone={() => undefined}
              filled={filled && m.id === "x"}
            />
          ) : undefined,
        }))}
      />
    </>
  );
}

function PersonSelect({
  id,
  label,
  hint,
  people,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  people: readonly Person[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        value={value}
        onValueChange={(v) => v && onChange(String(v))}
        items={people.map((p) => ({ value: p.id, label: p.name }))}
      >
        <SelectTrigger id={id} aria-describedby={`${id}-missing`}>
          <SelectValue placeholder={COPY.pick} />
        </SelectTrigger>
        <SelectContent>
          {people.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      <FieldMissing field={id} />
    </Field>
  );
}

/** «Bàn giao»: one recipient for the units (a working list agent), one for the contacts, a preview line, one press. */
function HandoverDialog({
  row,
  people,
  onDone,
  filled = false,
}: {
  row: Row;
  people: readonly Person[];
  onDone: (rowId: string, to: string) => void;
  filled?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(filled);
  const [listingsTo, setListingsTo] = useState<string | null>(
    filled ? (people.find((p) => p.listAgent)?.id ?? null) : null,
  );
  const [contactsTo, setContactsTo] = useState<string | null>(
    filled ? (people.find((p) => !p.listAgent)?.id ?? null) : null,
  );
  const agents = people.filter((p) => p.listAgent);
  const name = (pid: string | null) => people.find((p) => p.id === pid)?.name ?? "…";
  const listingsField = `${id}-listings`;
  const contactsField = `${id}-contacts`;

  function missing(): Missing[] {
    return [
      ...(row.listings && !agents.length ? [{ message: COPY.noListAgent }] : []),
      ...(row.listings && agents.length && !listingsTo
        ? [{ field: listingsField, message: COPY.missingListings }]
        : []),
      ...(row.contacts && !contactsTo
        ? [{ field: contactsField, message: COPY.missingContacts }]
        : []),
    ];
  }

  return (
    <FormDialog
      slot="handover-dialog"
      trigger={{
        render: (
          <Button variant="outline" size="sm" aria-label={`${COPY.handOver} · ${row.name}`} />
        ),
        label: COPY.handOver,
      }}
      title={`${COPY.handOver} · ${row.name}`}
      description={COPY.dialogDescription(row.name)}
      submitLabel={COPY.handOver}
      busyLabel={COPY.busy}
      busy={false}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setListingsTo(null);
          setContactsTo(null);
        }
      }}
      missing={missing}
      onSubmit={() => {
        setOpen(false);
        onDone(row.id, name(listingsTo ?? contactsTo));
      }}
    >
      {row.listings ? (
        agents.length ? (
          <PersonSelect
            id={listingsField}
            label={COPY.listingsTo}
            hint={COPY.listingsToHint}
            people={agents}
            value={listingsTo}
            onChange={setListingsTo}
          />
        ) : (
          <p className="text-sm text-destructive">{COPY.noListAgent}</p>
        )
      ) : null}
      {row.contacts ? (
        <PersonSelect
          id={contactsField}
          label={COPY.contactsTo}
          people={people}
          value={contactsTo}
          onChange={setContactsTo}
        />
      ) : null}
      <p className="text-sm" data-slot="handover-preview">
        {(!row.listings || listingsTo) && (!row.contacts || contactsTo)
          ? `${COPY.previewLead} ${COPY.preview(row.listings, name(listingsTo), row.contacts, name(contactsTo))}.`
          : COPY.previewWaiting(COPY.waiting(row.listings, row.contacts).replace(" · ", " và "))}
      </p>
    </FormDialog>
  );
}
