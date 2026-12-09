import Link from "next/link";

import { Badge } from "@/components/reui/badge";
import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";
import { FramedList, ListFace } from "@/components/candidate/framed-list";
import { SettingsGroup, SettingsRow, SettingsValue } from "@/components/candidate/settings-row";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { label } from "@/modules/company-config";
import {
  LOG_QUERY,
  parseLogFilter,
  permissionGroups as realPermissionGroups,
  type AdminLogView,
  type LogFilter,
} from "@/modules/identity";
import { AdminLogList, PermissionTable } from "@/modules/identity/ui";

import {
  PROTO_COPY as COPY,
  ROLE_ORDER,
  permissionGroups,
  sampleLog,
  scopeWord,
  type LogEntry,
  type LogKind,
  type PermissionCell,
} from "./bang-quyen-va-nhat-ky-data";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const BASE = "/proto/bang-quyen-va-nhat-ky";

/**
 * /proto/bang-quyen-va-nhat-ky: the clickable build of row 19a's two settings pages for its scope gate, three options
 * each (`?man=roles|admin-log`, `?loi=A|B|C`, `?state=`), on the real generated permission table and a made-up log.
 * Development only; the pages land at /settings/roles and /settings/admin-log in S3 of the row.
 */
export async function BangQuyenShowcase({ searchParams }: Props) {
  const q = await searchParams;
  const man = first(q.man) === "admin-log" ? "admin-log" : "roles";
  const loi = (["A", "B", "C"] as const).find((l) => l === first(q.loi)) ?? "A";
  const state = first(q.state) ?? "ready";
  const kind =
    (Object.keys(COPY.kinds) as LogKind[]).find((k) => k === first(q[LOG_QUERY.kind])) ?? "all";
  const title = label(man === "roles" ? "PermissionTable" : "AdminLog");
  return (
    <>
      <PageHeader title={title} />
      <nav aria-label={COPY.options} className="flex flex-wrap gap-2" data-slot="proto-options">
        {(["roles", "admin-log"] as const).flatMap((m) =>
          (["A", "B", "C"] as const).map((l) => (
            <Button
              key={`${m}-${l}`}
              size="sm"
              variant={m === man && l === loi ? "default" : "outline"}
              nativeButton={false}
              render={<Link href={`${BASE}?man=${m}&loi=${l}`} />}
            >
              {label(m === "roles" ? "PermissionTable" : "AdminLog")} · {l}
            </Button>
          )),
        )}
      </nav>
      {state === "forbidden" ? (
        <PageState kind="forbidden" homeHref="/" />
      ) : man === "roles" ? (
        <RolesOption loi={loi} />
      ) : loi === "A" ? (
        <RealLog filter={parseLogFilter(first(q[LOG_QUERY.kind])) ?? "all"} state={state} />
      ) : (
        <LogOption loi={loi} kind={kind} state={state} />
      )}
    </>
  );
}

function CellWord({ cell }: { cell: PermissionCell }) {
  return cell ? <span>{scopeWord(cell)}</span> : <span className="sr-only">{COPY.none}</span>;
}

function RolesOption({ loi }: { loi: "A" | "B" | "C" }) {
  const groups = permissionGroups();
  const roleNames = ROLE_ORDER.map((r) => label(r));
  // Option A, the owner's choice at Hỏi-4: the real component of /settings/roles on the real generated table.
  if (loi === "A")
    return (
      <div data-slot="roles-a">
        <PermissionTable
          groups={realPermissionGroups()}
          words={{
            roles: ROLE_ORDER.map((role) => ({ role, name: label(role) })),
            scopes: { company: label("ScopeCompany"), own: label("ScopeOwn") },
            none: COPY.none,
          }}
        />
      </div>
    );
  if (loi === "B")
    return (
      <Tabs defaultValue={ROLE_ORDER[0]} data-slot="roles-b">
        <TabsList>
          {ROLE_ORDER.map((r, i) => (
            <TabsTrigger key={r} value={r}>
              {roleNames[i]}
            </TabsTrigger>
          ))}
        </TabsList>
        {ROLE_ORDER.map((r, i) => (
          <TabsContent key={r} value={r}>
            <div className="flex flex-col gap-6 pt-4">
              {groups
                .map((g) => ({ ...g, rows: g.rows.filter((row) => row.cells[i]) }))
                .filter((g) => g.rows.length > 0)
                .map((g) => (
                  <section key={g.entity} className="flex flex-col gap-2">
                    <h2 className="text-sm font-medium">{g.title}</h2>
                    <SettingsGroup label={g.title}>
                      {g.rows.map((row) => (
                        <SettingsRow key={row.action} title={row.title}>
                          <SettingsValue>{scopeWord(row.cells[i])}</SettingsValue>
                        </SettingsRow>
                      ))}
                    </SettingsGroup>
                  </section>
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    );
  // C: the matrix of ReUI settings-11, drawn with a CSS grid for the comparison only (no table block in the store yet).
  const grid = "grid grid-cols-6 items-center gap-x-2";
  return (
    <Frame data-slot="roles-c">
      <FramePanel className="overflow-x-auto p-0">
        <div className="min-w-3xl" role="table" aria-label={label("PermissionTable")}>
          <div role="row" className={`${grid} border-b px-4 py-2 text-xs text-muted-foreground`}>
            <span role="columnheader" className="sticky left-0 col-span-2 bg-card">
              {label("Action")}
            </span>
            {roleNames.map((n) => (
              <span key={n} role="columnheader">
                {n}
              </span>
            ))}
          </div>
          {groups.map((g) => (
            <div key={g.entity} role="rowgroup">
              <div role="row" className="border-b bg-muted/40 px-4 py-2 text-sm font-medium">
                <span role="rowheader">{g.title}</span>
              </div>
              {g.rows.map((r) => (
                <div
                  key={r.action}
                  role="row"
                  className={`${grid} border-b px-4 py-2 text-sm last:border-b-0`}
                >
                  <span role="rowheader" className="sticky left-0 col-span-2 bg-card">
                    {r.title}
                  </span>
                  {r.cells.map((c, i) => (
                    <span
                      key={i}
                      role="cell"
                      className={c === "company" ? "font-medium" : "text-muted-foreground"}
                    >
                      <CellWord cell={c} />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </FramePanel>
    </Frame>
  );
}

const FILTER_OF: Record<Exclude<LogKind, "all">, Exclude<LogFilter, "all">> = {
  roles: "roles",
  config: "config",
  reveal: "phone-reveal",
};

/** A made-up line as the real list gets it: «dd/mm/yyyy» and «hh:mm» in Vietnam time become one instant. */
function asView(e: LogEntry, n: number): AdminLogView {
  const [d, m, y] = e.day.split("/");
  return {
    id: 1000 - n,
    at: new Date(`${y}-${m}-${d}T${e.time}:00+07:00`).toISOString(),
    actorName: e.who ?? COPY.system,
    actorRoles: e.role,
    sentence: e.what,
  };
}

/**
 * Option A, chosen by the owner at Hỏi-4: the real list of /settings/admin-log on the made-up lines, so the prototype
 * shows what was built. «Xem thêm» asks the real address for the next page; a browser test answers it.
 */
function RealLog({ filter, state }: { filter: LogFilter; state: string }) {
  if (state === "error")
    return (
      <div data-state="error">
        <PageState kind="error" />
      </div>
    );
  const lines = state === "empty" ? [] : sampleLog();
  const views = lines
    .map(asView)
    .filter((_, i) => filter === "all" || FILTER_OF[lines[i]!.kind] === filter);
  return (
    <AdminLogList
      key={filter}
      initial={views}
      next={views.length > 0 ? "con-tro-mau" : null}
      filter={filter}
      href={`${BASE}?man=admin-log&loi=A`}
    />
  );
}

function LogOption({ loi, kind, state }: { loi: "A" | "B" | "C"; kind: LogKind; state: string }) {
  const all = state === "empty" ? [] : sampleLog();
  const rows = kind === "all" ? all : all.filter((e) => e.kind === kind);
  const kinds = (
    <nav aria-label={label("AdminLog")} className="flex flex-wrap gap-2" data-slot="log-kinds">
      {(Object.keys(COPY.kinds) as LogKind[]).map((k) => (
        <Button
          key={k}
          size="sm"
          variant={k === kind ? "secondary" : "ghost"}
          nativeButton={false}
          render={
            <Link
              href={`${BASE}?man=admin-log&loi=${loi}${k === "all" ? "" : `&${LOG_QUERY.kind}=${k}`}`}
            />
          }
        >
          {COPY.kinds[k]}
        </Button>
      ))}
    </nav>
  );
  const foot =
    state === "loading-more" ? (
      <p className="text-sm text-muted-foreground">{COPY.loadingMore}</p>
    ) : rows.length > 0 ? (
      <Button variant="outline">{COPY.more}</Button>
    ) : null;
  const body =
    state === "error" ? (
      <PageState kind="error" />
    ) : rows.length === 0 ? (
      <p className="text-sm text-muted-foreground" data-slot="log-empty">
        {kind === "all" ? COPY.empty : COPY.emptyKind}
      </p>
    ) : loi === "A" ? (
      <LogA rows={rows} />
    ) : loi === "B" ? (
      <FramedList
        title={label("AdminLog")}
        slot="log-b"
        rows={rows.map((e) => ({
          id: e.id,
          main: (
            <ListFace
              name={e.what}
              sub={`${e.who ?? COPY.system}${e.role ? ` · ${e.role}` : ""}`}
              avatar={false}
            />
          ),
          secondary: `${e.day} ${e.time}`,
          tags: <Badge variant="secondary">{COPY.kinds[e.kind]}</Badge>,
        }))}
      />
    ) : (
      <LogC rows={rows} />
    );
  return (
    <div className="flex flex-col gap-4">
      {kinds}
      {body}
      {state === "error" ? null : <div>{foot}</div>}
    </div>
  );
}

function LogA({ rows }: { rows: LogEntry[] }) {
  const days = [...new Set(rows.map((e) => e.day))];
  return (
    <div className="flex flex-col gap-6" data-slot="log-a">
      {days.map((d) => (
        <section key={d} className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">{d}</h2>
          <SettingsGroup label={d}>
            {rows
              .filter((e) => e.day === d)
              .map((e) => (
                <SettingsRow
                  key={e.id}
                  title={e.what}
                  description={`${e.who ?? COPY.system}${e.role ? ` · ${e.role}` : ""}`}
                >
                  <SettingsValue>{e.time}</SettingsValue>
                </SettingsRow>
              ))}
          </SettingsGroup>
        </section>
      ))}
    </div>
  );
}

function LogC({ rows }: { rows: LogEntry[] }) {
  const grid = "grid grid-cols-12 gap-x-3";
  return (
    <Frame data-slot="log-c">
      <FrameHeader>
        <FrameTitle>{label("AdminLog")}</FrameTitle>
      </FrameHeader>
      <FramePanel className="overflow-x-auto p-0">
        <div className="min-w-3xl" role="table" aria-label={label("AdminLog")}>
          <div role="row" className={`${grid} border-b px-4 py-2 text-xs text-muted-foreground`}>
            <span role="columnheader" className="col-span-2">
              {COPY.when}
            </span>
            <span role="columnheader" className="col-span-3">
              {COPY.who}
            </span>
            <span role="columnheader" className="col-span-2">
              {COPY.kind}
            </span>
            <span role="columnheader" className="col-span-5">
              {COPY.what}
            </span>
          </div>
          {rows.map((e) => (
            <div
              key={e.id}
              role="row"
              className={`${grid} border-b px-4 py-2 text-sm last:border-b-0`}
            >
              <span role="cell" className="col-span-2 tabular-nums text-muted-foreground">
                {e.day} {e.time}
              </span>
              <span role="cell" className="col-span-3">
                {e.who ?? COPY.system}
              </span>
              <span role="cell" className="col-span-2">
                <Badge variant="secondary">{COPY.kinds[e.kind]}</Badge>
              </span>
              <span role="cell" className="col-span-5">
                {e.what}
              </span>
            </div>
          ))}
        </div>
      </FramePanel>
    </Frame>
  );
}
