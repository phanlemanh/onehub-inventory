// The plan of the trial data (tests/db/du-lieu-thu.ts, `make du-lieu-thu`): built without a database, the same every
// time, every row in the one trial company, and no real personal data. The load itself is tests/db/du-lieu-thu.db.test.ts.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  NOT_STAGING,
  TRIAL_KINDS,
  TRIAL_PEOPLE,
  assertStaging,
  buildTrialPlan,
  maskEmail,
  planCounts,
  projectOf,
  readOwnerEmail,
  GUIDE_PATH,
  guideCounts,
  type TrialPlan,
} from "./db/du-lieu-thu";
import { sampleKeepers } from "./db/can-mau";
import { GUIDE_STEPS, STEPS_WAITING, writingLines } from "./db/du-lieu-thu-buoc";
import { emailsIn, personalDataProblems, phonesIn } from "./db/du-lieu-thu-ca-nhan";
import { writeTarget } from "../db/scripts/dich-ghi";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const AGENT = "33333333-3333-4333-8333-333333333333";
const KEEPER = "44444444-4444-4444-8444-444444444444";

const planFor = (company: string): TrialPlan =>
  buildTrialPlan(company, { listAgent: AGENT, keeperId: () => KEEPER });

const allIds = (p: TrialPlan): string[] => [
  ...p.listingIds,
  ...[...p.sellers, ...p.buyers].map((c) => c.id),
  ...p.owners.map((o) => o.id),
  ...p.links.map((l) => l.id),
];

/** The plan with link codes blanked: everything else must come out the same on every run. */
const withoutCodes = (p: TrialPlan): TrialPlan => ({
  ...p,
  links: p.links.map((l) => ({ ...l, code: "" })),
});

/** Every string held anywhere in a value: statement text, statement values, objects and arrays. */
const textsOf = (v: unknown): string[] =>
  typeof v === "string"
    ? [v]
    : Array.isArray(v)
      ? v.flatMap(textsOf)
      : v && typeof v === "object"
        ? Object.values(v).flatMap(textsOf)
        : [];

/** Every string the plan holds: its rows, the trial people and the sample keepers. What the load writes besides is read
 * back from the database (tests/db/du-lieu-thu.db.test.ts, «every text the load wrote»). */
const everythingOf = (p: TrialPlan): string[] => [
  ...textsOf(p),
  ...textsOf(TRIAL_PEOPLE),
  ...textsOf(sampleKeepers(A)),
];

/** Every person's name a plan carries: contacts, link recipients, trial people, keepers and listing name columns. */
const namesOf = (p: TrialPlan): string[] => [
  ...[...p.sellers, ...p.buyers].map((c) => c.fullName),
  ...p.links.flatMap((l) => (l.recipientName ? [l.recipientName] : [])),
  ...Object.values(TRIAL_PEOPLE).map((person) => person.name),
  ...sampleKeepers(A).map((k) => k.name),
  ...p.listings.flatMap(nameColumnsOf),
];

/** An insert statement with `name` put in the first column whose name says it holds a person's name. */
const withNameColumn = (
  st: { text: string; values: readonly unknown[] },
  name: string,
): { text: string; values: unknown[] } => {
  const m = /insert into \S+\s*\(([^)]*)\)\s*values\s*\(([^)]*)\)/i.exec(st.text)!;
  const cols = m[1]!.split(",").map((c) => c.trim());
  const slots = m[2]!.split(",").map((v) => v.trim());
  const at = cols.findIndex((col, i) => /name/i.test(col) && /^\$\d+/.test(slots[i] ?? ""));
  const slot = Number(/^\$(\d+)/.exec(slots[at]!)![1]) - 1;
  return { ...st, values: st.values.map((v, i) => (i === slot ? name : v)) };
};

/** The values an insert statement puts in a column whose name says it holds a person's name. */
const nameColumnsOf = (st: { text: string; values: readonly unknown[] }): string[] => {
  const m = /insert into \S+\s*\(([^)]*)\)\s*values\s*\(([^)]*)\)/i.exec(st.text);
  if (!m) return [];
  const cols = m[1]!.split(",").map((c) => c.trim());
  const slots = m[2]!.split(",").map((v) => v.trim());
  return cols.flatMap((col, i) => {
    const slot = /^\$(\d+)/.exec(slots[i] ?? "");
    const value = slot ? st.values[Number(slot[1]) - 1] : undefined;
    return /name/i.test(col) && typeof value === "string" ? [value] : [];
  });
};

describe("trial data plan", () => {
  it("is the same on every run but for link codes, so a second load finds every row by its id", () => {
    // Arrange, Act
    const first = planFor(A);
    const again = planFor(A);

    // Assert
    expect(withoutCodes(again)).toEqual(withoutCodes(first));
  });

  it("makes every link code random, never worked out from the company or the link id", () => {
    const first = planFor(A).links.map((l) => l.code);
    const again = new Set(planFor(A).links.map((l) => l.code));

    expect(first.length).toBeGreaterThan(0);
    expect(first.filter((code) => again.has(code))).toEqual([]);
    expect(new Set(first).size).toBe(first.length);
  });

  it("gives another company none of its ids or link codes", () => {
    const a = planFor(A);
    const b = planFor(B);

    const shared = allIds(a).filter((id) => allIds(b).includes(id));
    expect(shared).toEqual([]);
    const codesOfB = new Set(b.links.map((l) => l.code));
    expect(a.links.map((l) => l.code).filter((code) => codesOfB.has(code))).toEqual([]);
  });

  it("writes every listing into the one company and links only its own listings", () => {
    const p = planFor(A);

    expect(new Set(p.listings.map((s) => s.values[1]))).toEqual(new Set([A]));
    const own = new Set(p.listingIds);
    for (const o of p.owners) expect(own.has(o.listingId)).toBe(true);
    for (const l of p.links) for (const id of l.listingIds) expect(own.has(id)).toBe(true);
    for (const c of p.calls) expect(own.has(c.listingId)).toBe(true);
  });

  it("holds every listing state, owners and buyers, every call outcome and sent links", () => {
    const p = planFor(A);
    const states = new Set(
      p.listings.filter((s) => /insert into listings/.test(s.text)).map((s) => s.values[2]),
    );

    expect(states).toEqual(
      new Set(["Incomplete", "Active", "Pending", "Hold", "Closed", "Withdrawn"]),
    );
    expect(p.sellers.length).toBeGreaterThan(0);
    expect(p.buyers.length).toBeGreaterThan(0);
    expect(new Set(p.calls.map((c) => c.outcome)).size).toBe(6);
    expect(p.links.some((l) => l.openCount > 0)).toBe(true);
    expect(p.links.some((l) => l.openCount === 0)).toBe(true);
  });

  it("counts every kind for the dry run", () => {
    const counts = planCounts(planFor(A));

    for (const k of TRIAL_KINDS) expect(counts[k], k).toBeGreaterThan(0);
  });

  it("uses only placeholder names, 0900 000 0xx numbers and example.test addresses in every row it writes", () => {
    // Arrange
    const p = planFor(A);
    const keepers = sampleKeepers(A);
    const contacts = [...p.sellers, ...p.buyers];

    // Act
    const problems = personalDataProblems(everythingOf(p), namesOf(p));

    // Assert: nothing breaks the rule, and the reading really reaches the data (positive control)
    expect(problems).toEqual([]);
    expect(
      textsOf(TRIAL_PEOPLE).flatMap(emailsIn),
      "every trial person's address is read",
    ).toHaveLength(Object.keys(TRIAL_PEOPLE).length);
    expect(textsOf(keepers).flatMap(emailsIn), "every keeper's address is read").toHaveLength(
      keepers.length,
    );
    const numbers = new Set(contacts.flatMap((c) => c.phones.split(", ")));
    expect(numbers.size, "the contacts hold numbers").toBeGreaterThan(0);
    expect(new Set(textsOf(contacts).flatMap(phonesIn)), "every contact number is read").toEqual(
      numbers,
    );
    expect(namesOf(p).length).toBeGreaterThan(0);
    expect(
      p.listings.flatMap(nameColumnsOf).length,
      "the reading reaches the name columns of the listings",
    ).toBeGreaterThan(0);
  });

  it("catches a name, a number and an address off the placeholder rule planted in the plan", () => {
    // Arrange: fake data in the test ranges, but off the repository's shape
    const p = planFor(A);
    const planted: TrialPlan = {
      ...p,
      sellers: [
        ...p.sellers,
        {
          ...p.sellers[0]!,
          fullName: "Người thử không ngoặc",
          phones: "0900 000 123",
          phoneKey: "0900000123",
        },
      ],
      links: [
        ...p.links,
        { ...p.links[0]!, recipientName: "[Tên] Khách thử nguoi-thu@example.com" },
      ],
      listings: p.listings.map((st, i) =>
        i === p.listings.findIndex((x) => nameColumnsOf(x).length > 0)
          ? withNameColumn(st, "Người giữ hàng không ngoặc")
          : st,
      ),
    };

    // Act
    const problems = personalDataProblems(everythingOf(planted), namesOf(planted));

    // Assert
    expect(new Set(problems)).toEqual(
      new Set([
        "nguoi-thu@example.com",
        "0900000123",
        "Người thử không ngoặc",
        "Người giữ hàng không ngoặc",
      ]),
    );
  });

  it("makes link codes of the shape the database checks", () => {
    for (const l of planFor(A).links) expect(l.code).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });
});

describe("the owner's address", () => {
  it("is read in lower case and never printed whole", () => {
    const email = readOwnerEmail("  Chu.Kho+thu@Example.TEST ");

    expect(email).toBe("chu.kho+thu@example.test");
    expect(maskEmail(email!)).toBe("c***@example.test");
  });

  it("is optional, and refused when it is not an address", () => {
    expect(readOwnerEmail(undefined)).toBeNull();
    expect(readOwnerEmail("  ")).toBeNull();
    expect(() => readOwnerEmail("khong-phai-thu")).toThrow(/không phải một địa chỉ e-mail/);
  });
});

describe("a hosted run", () => {
  const STAGING = "aaaaaaaaaaaaaaaaaaaa";
  const OTHER = "bbbbbbbbbbbbbbbbbbbb";
  const pooler = (role: string, ref: string) =>
    `postgres://${role}.${ref}:local-only@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`;
  const direct = (ref: string) =>
    `postgres://postgres:local-only@db.${ref}.supabase.co:5432/postgres`;

  it("reads the project of a pooler user or a direct host, and nothing else", () => {
    expect(projectOf(pooler("postgres", STAGING))).toBe(STAGING);
    expect(projectOf(pooler("quy_hang_login", STAGING))).toBe(STAGING);
    expect(projectOf(direct(STAGING))).toBe(STAGING);
    expect(projectOf("postgres://postgres:local-only@127.0.0.1:5560/onehub_dev")).toBeNull();
    expect(
      projectOf(`postgres://postgres.${STAGING}:local-only@evil.example.test:5432/postgres`),
    ).toBeNull();
    expect(projectOf("not a url")).toBeNull();
  });

  it("goes on only when both strings are on the declared staging project", () => {
    expect(() =>
      assertStaging(STAGING, pooler("postgres", STAGING), pooler("quy_hang_login", STAGING)),
    ).not.toThrow();
    expect(() =>
      assertStaging(STAGING, direct(STAGING), pooler("quy_hang_login", STAGING)),
    ).not.toThrow();
  });

  it("is refused when a string is on another project or no project is declared", () => {
    const refused = [
      [STAGING, pooler("postgres", OTHER), pooler("quy_hang_login", OTHER)],
      [STAGING, pooler("postgres", STAGING), pooler("quy_hang_login", OTHER)],
      [STAGING, direct(OTHER), pooler("quy_hang_login", STAGING)],
      [undefined, pooler("postgres", STAGING), pooler("quy_hang_login", STAGING)],
      ["short", pooler("postgres", "short"), pooler("quy_hang_login", "short")],
    ] as const;
    for (const [project, ownerUrl, loginUrl] of refused)
      expect(() => assertStaging(project, ownerUrl, loginUrl), `${project} ${ownerUrl}`).toThrow(
        NOT_STAGING,
      );
  });
});

describe("where a write script writes (db/scripts/dich-ghi.ts, shared by du-lieu-thu and tin-rao-doc-lai)", () => {
  const hosted = {
    MIGRATE_DATABASE_URL: "postgres://x:local-only@127.0.0.1:1/nope",
    DATABASE_URL: "postgres://y:local-only@127.0.0.1:1/nope",
  };

  it("refuses a run that names both a lane database and MIGRATE_DATABASE_URL", () => {
    for (const script of ["nap-du-lieu-thu.ts", "doc-lai-tep.ts"])
      expect(() => writeTarget({ script, db: "du_lieu_thu", env: hosted })).toThrow(
        /^từ chối: có cả DB lẫn MIGRATE_DATABASE_URL/,
      );
  });

  it("takes the lane database when the shell has no hosted string, and the hosted one when no DB is named", () => {
    // Arrange, Act
    const lane = writeTarget({ script: "s", db: "du_lieu_thu", env: { DB_PORT: "5620" } });
    const away = writeTarget({ script: "s", db: undefined, env: hosted });

    // Assert
    expect(lane).toEqual({
      ownerUrl: "postgres://postgres:local-only@127.0.0.1:5620/du_lieu_thu",
      loginUrl: "postgres://quy_hang_login:local-only@127.0.0.1:5620/du_lieu_thu",
      hosted: false,
    });
    expect(away).toEqual({
      ownerUrl: hosted.MIGRATE_DATABASE_URL,
      loginUrl: hosted.DATABASE_URL,
      hosted: true,
    });
  });

  it("gives the usage line for no target, a bad name, or a hosted owner without its login string", () => {
    const cases: [string | undefined, Record<string, string>][] = [
      [undefined, {}],
      ["Bad-Name;", {}],
      [undefined, { MIGRATE_DATABASE_URL: hosted.MIGRATE_DATABASE_URL }],
    ];
    for (const [db, env] of cases)
      expect(() => writeTarget({ script: "doc-lai-tep.ts", db, env }), String(db)).toThrow(
        /^cách dùng: doc-lai-tep\.ts/,
      );
  });
});

describe("the guide's table of counts", () => {
  it("states, kind by kind, the counts the plan loads", () => {
    // Arrange
    const stated = guideCounts(readFileSync(GUIDE_PATH, "utf8"));

    // Act
    const planned = planCounts(planFor(A));

    // Assert: every kind is in the table, with the plan's number
    expect(stated).toEqual(planned);
  });

  it("reads a changed number, so a guide that drifts from the plan fails", () => {
    const guide = readFileSync(GUIDE_PATH, "utf8").replace(/^(\| Hàng\s+\| )90 /m, "$191 ");
    expect(guideCounts(guide).listings).toBe(91);
  });
});

describe("the guide's writing steps", () => {
  const lines = writingLines(readFileSync(GUIDE_PATH, "utf8"));

  it("gives every step of the guide that writes a case of its own, or names the pull request it waits for", () => {
    // Arrange, Act
    const missing = lines.filter(
      (l) =>
        !STEPS_WAITING[l.section] &&
        !GUIDE_STEPS.some((s) => s.section === l.section && l.line.includes(s.line)),
    );

    // Assert
    expect(lines.length, "the guide's writing lines are read").toBeGreaterThanOrEqual(
      GUIDE_STEPS.length,
    );
    expect(missing).toEqual([]);
  });

  it("keeps no step the guide no longer has", () => {
    const stale = GUIDE_STEPS.filter(
      (s) => !lines.some((l) => l.section === s.section && l.line.includes(s.line)),
    );

    expect(stale).toEqual([]);
  });
});
