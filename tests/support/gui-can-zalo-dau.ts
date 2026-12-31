// Row ZL-8 (_acceptance/gui-can-qua-zalo-cua-san, AC-1): a unit, its catalog unit, its owner and its floor price with a value of its
// own in every field, and for each field whether a buyer may get it. The fields come from the generated model: one that is in no line
// here is named and turns the measure red. Used on Postgres (tests/db) and with the real service (tests/e2e-db). Test data only.
import { randomUUID } from "node:crypto";

import { LABELS } from "@/generated/labels";
import {
  formatArea,
  formatCount,
  formatMoney,
  formatMoneyPrecise,
  formatPhone,
} from "@/lib/format";

import { fieldsOf, ONTOLOGY } from "./customer-output";

/** Runs one statement as the owner of the tables, always on the same connection. */
export type Run = <T extends object>(sql: string, values?: unknown[]) => Promise<T[]>;

type Row = Record<string, unknown>;
/**
 * A field of the model: `goes`, one of the nine approved parts (the value is what it is made from); `set`, a value of its own;
 * `kept`, the value the row has anyway; `alone`, too short to be looked for, so it is changed with nothing else and everything that
 * leaves has to stay as it was; `none`, why there is nothing to look for. `column` where it is not the field in snake case.
 * `on`: a unit that is offered, or the owner it has, cannot have it, so it stands on another row of the scene.
 */
type Mark = { column?: string } & (
  | { goes: string | number | null }
  | { set: string | number | object; on?: "former" | "erased" | "removed" }
  | { kept: true; on?: "former" }
  | { alone: (row: Row) => Row }
  | { of: string }
  | { none: "no column" | "the service is told which brokerage it serves" }
);
const kept: Mark = { kept: true };
const typed: Mark = { set: "Typed" };
const noColumn: Mark = { none: "no column" };
const brokerage: Mark = { none: "the service is told which brokerage it serves" };
// A whole number is looked for in logs full of random ids: it is nine digits long, for four were found inside an address by chance.
/** Somebody of its own for every field that says who did it. */
const somebody = (n: number) => `dada0000-0000-4000-8000-00000000000${n}`;
/** What the marked unit carries once it is removed, which only that one test makes it. */
export const REMOVED = { at: "1988-02-24T04:05:06Z", by: somebody(1) };
const COMPLEX = "dau-ten-phan-khu";
const numbersOf = (row: Row) => String(row["phones"]).split(", ");

/** The floor is an approved part as its band only: the floor itself is looked for as any other value. */
export const FLOOR = "17B";
const TABLES = {
  Listing: {
    table: "listings",
    fields: {
      ...{ id: kept, companyId: brokerage },
      // The names of the building and of the project are approved parts, from the catalog's own rows; the code is the catalog unit's.
      ...{ subdivisionName: noColumn, complexName: { of: COMPLEX }, buildingName: noColumn },
      ...{ unitNumber: noColumn, standardStatus: { set: "Active" } },
      ...{ listPrice: { goes: 3_250_000_000 }, closePrice: { set: 2_871_113_222 } },
      ...{ closeDate: { set: "1987-03-14" }, withdrawnReason: { set: "owner_changed_mind" } },
      lastConfirmedAt: { set: "1987-04-15T04:05:06Z" },
      removedAt: { set: REMOVED.at, on: "removed" },
      removedBy: { set: REMOVED.by, on: "removed" },
      originalEntryTimestamp: { set: "1987-05-16T04:05:06Z" },
      ...{ furnished: { goes: "Partially" }, occupantType: { set: "Vacant" } },
      ...{ feeInclusion: { set: "Excluded" }, priceSetAt: { set: "1987-06-17T04:05:06Z" } },
      ...{ legalStatus: { set: "dau-phap-ly" }, financing: { set: "dau-khoan-vay" } },
      listAgentKey: { ...kept, column: "list_agent_user_id" },
      ...{ listAgentFullName: { set: "[Tên] dau-nguoi-giu" }, version: { set: 7_204_163 } },
      ...{ livingArea: { goes: 68.5 }, livingAreaSource: typed },
      ...{ floor: { goes: FLOOR }, floorSource: typed },
      ...{ bedroomsTotal: { goes: 3 }, bedroomsTotalSource: typed },
      ...{ directionFaces: { goes: "Đông Nam" }, directionFacesSource: typed },
      ...{ propertySubType: { goes: "Condominium" }, propertySubTypeSource: typed },
      ...{ stories: { set: 730_100_019 }, storiesSource: typed },
      ...{ finishLevel: noColumn, finishLevelSource: noColumn },
      ...{ lotPosition: noColumn, lotPositionSource: noColumn },
      ...{ lowRiseType: noColumn, lowRiseTypeSource: noColumn },
      ...{ lotSizeArea: { set: 7302.5 }, lotSizeAreaSource: typed },
      ...{ buildingAreaTotal: { set: 7303.5 }, buildingAreaTotalSource: typed },
      ...{ lotWidth: { set: 7304.5 }, lotWidthSource: typed },
      ...{ lotDepth: { set: 7305.5 }, lotDepthSource: typed },
      ...{ lotShape: { set: "WidensToBack" }, lotShapeSource: typed },
      ...{ roadFrontageType: { set: "Car Alley" }, roadFrontageTypeSource: typed },
      ...{ roadWidth: { set: 7306.5 }, roadWidthSource: typed },
      ...{ openSides: { alone: () => ({ open_sides: 1 }) }, openSidesSource: typed },
      ...{ listingContractDate: noColumn, purchaseContractPrice: noColumn },
      customFields: { set: { "dau-ten-truong-rieng": "dau-truong-rieng" } },
    },
    /** What the checks of the table ask for beside the marks. */
    more: { open_sides: 2 },
  },
  // Its five attributes stand behind the listing's own: here they are internal too.
  Unit: {
    table: "catalog_units",
    fields: {
      ...{ unitKey: kept, upi: kept, subdivisionKey: kept, buildingKey: kept },
      // The key is the marked unit's own, set beside the name it leads to.
      ...{ complexKey: kept, stackKey: { set: `stk_DAV${"0".repeat(23)}` } },
      stack: { set: "dau-truc" },
      // The same words are the approved name of the building.
      buildingName: { goes: null },
      ...{ unitNumber: { set: "dau-ma-can" }, floor: { set: "29C" }, livingArea: { set: 7311.5 } },
      ...{ bedroomsTotal: { set: 731_200_019 }, directionFaces: { set: "dau-huong-danh-muc" } },
      ...{ propertyType: { set: "Residential" }, propertySubType: { set: "Townhouse" } },
      ...{ stories: { set: 731_300_019 }, finishLevel: { set: "ExteriorFinished" } },
      ...{ lotPosition: { set: "EndUnit" }, lowRiseType: { set: "SemiDetached" } },
      ...{ lotSizeArea: { set: 7314.5 }, buildingAreaTotal: { set: 7315.5 } },
      ...{ lotWidth: { set: 7316.5 }, lotDepth: { set: 7317.5 } },
      ...{ lotShape: { set: "NarrowsToBack" }, streetName: { set: "dau-ten-duong" } },
      ...{ roadFrontageType: { set: "Motorbike Alley" }, roadWidth: { set: 7318.5 } },
      ...{
        openSides: { alone: () => ({ open_sides: 1 }) },
        streetNumber: { set: "dau-so-nha" },
      },
    },
    more: { open_sides: 3 },
  },
  Contact: {
    table: "contacts",
    fields: {
      ...{ id: kept, companyId: brokerage },
      ...{ fullName: { set: "[Tên] dau-chu-nha" }, contactTypes: kept, phones: kept },
      ownerMemberKey: { ...kept, column: "owner_member" },
      // Both are made from the numbers, which are looked for whole.
      phoneTail: {
        alone: (row) => ({
          phones: ["0900000094", ...numbersOf(row).slice(1)].join(", "),
          phone_key: "0900000094",
        }),
      },
      phoneCount: {
        alone: (row) => ({ phones: [...numbersOf(row), "0900000095"].join(", ") }),
      },
      ...{ email: { set: "dau-thu@example.test" }, leadSource: { set: "Canvass" } },
      ...{ notes: { set: "dau-ghi-chu-chu-nha" }, version: { set: 7_204_164 } },
      ...{ createdBy: kept, createdAt: { set: "1987-07-18T04:05:06Z" } },
      removedAt: { set: "1988-01-23T04:05:06Z", on: "former" },
      ...{ removedBy: { set: somebody(2), on: "former" }, mergedInto: { ...kept, on: "former" } },
      erasedAt: { set: "1988-03-25T04:05:06Z", on: "erased" },
      erasedBy: { set: somebody(3), on: "erased" },
      eraseRequestedOn: { set: "1988-04-26", on: "erased" },
      eraseDueOn: { set: "1988-05-27" },
    },
    more: {},
  },
  ListingOwner: {
    table: "listing_owners",
    fields: {
      ...{ id: kept, companyId: brokerage },
      ...{ contactId: kept, listingId: kept, contactType: { set: "Landlord" }, createdBy: kept },
      createdAt: { set: "1987-08-19T04:05:06Z" },
      removedAt: { set: "1988-06-28T04:05:06Z", on: "former" },
      // Whose unit it was before the merge.
      ...{ removedBy: { set: somebody(4), on: "former" }, side: kept },
    },
    more: {},
  },
  OwnerCall: {
    table: "owner_calls",
    fields: {
      ...{ id: kept, companyId: brokerage, listingId: kept },
      ...{ outcome: { set: "PriceKept" }, note: { set: "dau-ghi-chu-cuoc-goi" } },
      // Where the answer was heard (row ZL-6).
      source: { set: "ZaloMessage" },
      ...{ callerUserId: kept, callerRoles: kept, calledAt: { set: "1987-09-20T04:05:06Z" } },
      // The press that saved the call, 64 signs of a hash as the table asks, and the version it left (pull request 468).
      ...{ requestKey: { set: "da89".repeat(16) }, leftVersion: { set: 732_100_019 } },
    },
    more: {},
  },
  OwnerFloorPrice: {
    table: "owner_floor_prices",
    fields: {
      ...{ id: kept, companyId: brokerage, listingId: kept },
      ...{ ownerCallId: kept, netAmount: { set: 2_987_654_321 }, statedOn: { set: "1987-10-21" } },
      ...{ recordedBy: kept, recordedAt: { set: "1987-11-22T04:05:06Z" } },
    },
    more: {},
  },
} satisfies Record<string, { table: string; fields: Record<string, Mark>; more: object }>;
type Entity = keyof typeof TABLES;
const ENTITIES = Object.keys(TABLES) as Entity[];
const marksOf = (entity: Entity) => TABLES[entity].fields as Record<string, Mark>;
const columnOf = (field: string, mark: Mark) =>
  mark.column ?? field.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/** The fields of the model nobody said of whether a buyer may get them, and the lines of a field the model no longer has. */
export function untold(model = ONTOLOGY): string[] {
  return ENTITIES.flatMap((entity) => {
    const fields = fieldsOf(model, entity).map(({ field }) => field);
    const told = Object.keys(marksOf(entity));
    return [
      ...fields.filter((f) => !told.includes(f)).map((f) => `in no line: ${entity}.${f}`),
      ...told.filter((f) => !fields.includes(f)).map((f) => `not in the model: ${entity}.${f}`),
    ];
  });
}

/** One internal value and each way it may be written. */
export type Secret = { field: string; ways: string[] };
/** What the label table calls a choice of a closed list: its concept is the list's own word before the value. */
const LISTS = [
  ...[
    "",
    "Status",
    "Occupant",
    "Fee",
    "Withdrawn",
    "LotShape",
    "RoadFrontage",
    "SubType",
    "Finish",
  ],
  ...["Lot", "LowRise", "LeadSource", "OwnerCall", "Source"],
];
function wordsOf(value: string): string[] {
  const code = value.replace(/(?:^|[ _])([a-z])/gi, (_, c: string) => c.toUpperCase());
  const labels: Readonly<Record<string, { pref: string; alt?: readonly string[] }>> = LABELS;
  return LISTS.flatMap((list) => {
    const found = labels[`${list}${code}`];
    return found ? [found.pref, ...(found.alt ?? [])] : [];
  });
}
/** The ways one value may be written: as it is stored, and as each format and label of the product shows it. */
function waysOf(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap(waysOf);
  if (typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => [k, ...waysOf(v)]);
  if (typeof value === "number")
    return [
      String(value),
      ...(Number.isInteger(value) ? [formatCount(value)] : []),
      // An area and a length are written alike, but for the unit after them.
      formatArea(value).replace(" m²", ""),
      ...(value > 1_000_000_000 ? [formatMoney(value), formatMoneyPrecise(value)] : []),
    ];
  const text = String(value);
  // One field holds every number of a person: any one of them is enough to reach them.
  if (/^0\d{9}(, 0\d{9})*$/.test(text))
    return text.split(", ").flatMap((phone) => [phone, formatPhone(phone)]);
  const day = /^(\d{4})-(\d\d)-(\d\d)(T|$)/.exec(text);
  return day ? [text.slice(0, 10), `${day[3]}/${day[2]}/${day[1]}`] : [text, ...wordsOf(text)];
}

export type Marked = { listing: string; upi: string; owner: string; secrets: Secret[] };
/**
 * Marks every field of this unit, which has an owner already: a catalog unit of its own in a project of the catalog, a call to the
 * owner and the floor price they said, somebody who was its owner until they were merged into this one, and one who was erased. The
 * values looked for are read back from the rows, so one that was not stored is not missed.
 */
export async function markUnit(
  run: Run,
  { company, listing, caller }: { company: string; listing: string; caller: string },
): Promise<Marked> {
  const upi = `urn:onehub:upi:dau-${listing}`;
  const key = `unt_${listing.replaceAll("-", "").slice(0, 26).toUpperCase()}`;
  const complex = `dau-phan-khu-${listing}`;
  const set = (entity: Entity, on?: "former" | "erased") => ({
    ...Object.fromEntries(
      Object.entries(marksOf(entity)).flatMap(([field, mark]) => {
        if (("on" in mark ? mark.on : undefined) !== on) return [];
        if ("set" in mark) return [[columnOf(field, mark), mark.set]];
        return "goes" in mark && mark.goes !== null ? [[columnOf(field, mark), mark.goes]] : [];
      }),
    ),
    ...(on ? {} : TABLES[entity].more),
  });
  const update = (entity: Entity, where: string, id: string) =>
    put(run, entity, where, id, set(entity));
  // The rules of the tables are asked elsewhere; here every value has to stand as it is written.
  await run("set session_replication_role = replica");
  try {
    await run(
      `insert into catalog_units
       select r.* from catalog_units u, jsonb_populate_record(u, $1) r
        where u.unit_key = (select min(unit_key) from catalog_units where building_name is not null)`,
      [JSON.stringify({ ...set("Unit"), upi, unit_key: key, complex_key: complex })],
    );
    await run(
      `insert into catalog_nodes (slug, node_type, name, subdivision_slug)
       select $1, 'complex', $2, subdivision_key from catalog_units where upi = $3`,
      [complex, COMPLEX, upi],
    );
    await run("delete from listing_pending_units where listing_id = $1", [listing]);
    await run(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [listing, company, upi],
    );
    const [call] = await run<{ id: string }>(
      `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
       values ($1, $2, 'PriceKept', 'x', $3, '{ListAgent}') returning id`,
      [company, listing, caller],
    );
    await run(
      `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
       values ($1, $2, $3, 1000000, current_date, $4)`,
      [company, listing, call!.id, caller],
    );
    await update("Listing", "id", listing);
    for (const entity of ["ListingOwner", "OwnerCall", "OwnerFloorPrice"] as const)
      await update(entity, "listing_id", listing);
    const [owner] = await run<{ id: string }>(
      "select contact_id as id from listing_owners where listing_id = $1",
      [listing],
    );
    await update("Contact", "id", owner!.id);
    await run("update contacts set phones = phones || ', 0900000097' where id = $1", [owner!.id]);
    const beside = { former: randomUUID(), erased: randomUUID() };
    const theirs = { company_id: company, created_by: caller, owner_member: caller };
    await insert(run, "contacts", {
      ...{ id: beside.former, ...theirs, contact_types: ["Seller"] },
      ...{ full_name: "[Tên] dau-chu-cu", phones: "0900000096", phone_key: "0900000096" },
      ...{ merged_into: owner!.id, ...set("Contact", "former") },
    });
    await insert(run, "contacts", {
      ...{ id: beside.erased, ...theirs, contact_types: ["Seller"] },
      ...{ removed_at: "1988-03-25T04:05:06Z", removed_by: somebody(3) },
      ...set("Contact", "erased"),
    });
    for (const contact of [beside.former, beside.erased])
      await insert(run, "listing_owners", {
        ...{ company_id: company, listing_id: listing, contact_id: contact, created_by: caller },
        ...{ contact_type: "Seller", ...set("ListingOwner", "former") },
      });
    await put(run, "ListingOwner", "contact_id", owner!.id, { side: beside.former });
    const rowsAt = { listing, upi, owner: owner!.id, ...beside };
    return { listing, upi, owner: owner!.id, secrets: await secretsOf(run, rowsAt) };
  } finally {
    await run("set session_replication_role = origin");
  }
}

/** Writes these columns of one row, each by the type the table gives it. */
async function put(run: Run, entity: Entity, where: string, id: string, values: Row) {
  const { table } = TABLES[entity];
  const columns = Object.keys(values);
  await run(
    `update ${table} t set (${columns.join(", ")}) = (select ${columns.map((c) => `r.${c}`).join(", ")}
       from jsonb_populate_record(null::${table}, $2) r) where ${where} = $1`,
    [id, JSON.stringify(values)],
  );
}
/** Adds a row of these columns; the rest is as the table has it by itself. */
async function insert(run: Run, table: string, values: Row) {
  const columns = Object.keys(values).join(", ");
  await run(
    `insert into ${table} (${columns}) select ${columns} from jsonb_populate_record(null::${table}, $1)`,
    [JSON.stringify(values)],
  );
}

type Rows = { listing: string; upi: string; owner: string; former: string; erased: string };
/** What is stored in every field that no buyer may get. A field without a value of its own is an error, never passed over. */
async function secretsOf(run: Run, at: Rows): Promise<Secret[]> {
  const row = async (entity: Entity, by: Row): Promise<Row> => {
    const columns = Object.keys(by);
    const all = await run<{ row: Row }>(
      `select to_jsonb(t) as row from ${TABLES[entity].table} t
        where ${columns.map((column, n) => `t.${column} = $${n + 1}`).join(" and ")}`,
      Object.values(by),
    );
    if (all.length !== 1) throw new Error(`${all.length} rows of ${entity} were marked, not one`);
    return all[0]!.row;
  };
  const ofUnit = { listing_id: at.listing };
  const main: Record<Entity, Row> = {
    ...{ Listing: { id: at.listing }, Unit: { upi: at.upi }, Contact: { id: at.owner } },
    ListingOwner: { ...ofUnit, contact_id: at.owner },
    ...{ OwnerCall: ofUnit, OwnerFloorPrice: ofUnit },
  };
  const beside = (entity: Entity, on: "former" | "erased"): Row =>
    entity === "Contact" ? { id: at[on] } : { ...ofUnit, contact_id: at[on] };
  const secrets: Secret[] = [];
  for (const entity of ENTITIES) {
    const own = await row(entity, main[entity]);
    for (const [field, mark] of Object.entries(marksOf(entity))) {
      const name = `${entity}.${field}`;
      const column = columnOf(field, mark);
      if ("none" in mark || "of" in mark) {
        if (("of" in mark || mark.none === "no column") === column in own)
          throw new Error(`the table of marks is wrong about the column of ${name}`);
        if ("of" in mark) secrets.push({ field: name, ways: [mark.of] });
        continue;
      }
      // Of the approved parts only the floor has a value that may not be seen.
      if ("alone" in mark || ("goes" in mark && field !== "floor")) continue;
      const on = "on" in mark ? mark.on : undefined;
      const stored =
        on === "removed" && "set" in mark
          ? mark.set
          : (on && on !== "removed" ? await row(entity, beside(entity, on)) : own)[column];
      const ways = waysOf(stored);
      if (ways.length === 0 || ways.some((way) => way.length < 3))
        throw new Error(`nothing to look for in ${name}`);
      secrets.push({ field: name, ways });
    }
  }
  return secrets;
}

/** The fields that are too short to be looked for: each is changed alone. */
export const ALONE = ENTITIES.flatMap((entity) =>
  Object.entries(marksOf(entity)).flatMap(([field, mark]) =>
    "alone" in mark ? [{ entity, field, to: mark.alone }] : [],
  ),
);
/** Changes one field of the marked unit, or what it is made from, while `during` runs, and puts it back. */
export async function changedAlone<T>(
  run: Run,
  marked: Marked,
  { entity, field, to }: { entity: Entity; field: string; to: (row: Row) => Row },
  during: () => Promise<T>,
): Promise<T> {
  const [where, id] = {
    ...{
      Listing: ["id", marked.listing],
      Unit: ["upi", marked.upi],
      Contact: ["id", marked.owner],
    },
    ...{ ListingOwner: ["", ""], OwnerCall: ["", ""], OwnerFloorPrice: ["", ""] },
  }[entity] as [string, string];
  const read = async () =>
    (
      await run<{ row: Row }>(
        `select to_jsonb(t) as row from ${TABLES[entity].table} t where ${where} = $1`,
        [id],
      )
    )[0]!.row;
  const write = async (values: Row) => {
    await run("set session_replication_role = replica");
    try {
      await put(run, entity, where, id, values);
    } finally {
      await run("set session_replication_role = origin");
    }
  };
  const before = await read();
  const values = to(before);
  await write(values);
  try {
    const column = columnOf(field, marksOf(entity)[field]!);
    if ((await read())[column] === before[column])
      throw new Error(`${entity}.${field} did not change`);
    return await during();
  } finally {
    await write(Object.fromEntries(Object.keys(values).map((one) => [one, before[one]])));
  }
}

/** Takes the marked catalog unit away again, where the catalog is shared with other tests. */
export async function unmark(run: Run, { listing, upi }: Marked): Promise<void> {
  await run("set session_replication_role = replica");
  await run("delete from listing_units where listing_id = $1", [listing]);
  await run("delete from catalog_units where upi = $1", [upi]);
  await run("delete from catalog_nodes where slug = $1", [`dau-phan-khu-${listing}`]);
  await run("set session_replication_role = origin");
}

/** The fields whose value stands in this text, however it is written; `but` for those the reader may have. */
export const seenIn = (text: string, secrets: readonly Secret[], but: readonly string[] = []) =>
  secrets
    .filter(({ field, ways }) => !but.includes(field) && ways.some((way) => text.includes(way)))
    .map(({ field }) => field);

const TOOK = "[\\d.]+(?:ms|s|min)";
const STEP = "(?:next\\.js|proxy\\.ts|generate-params|application-code)";
/**
 * The log of the product without one address: the server notes each request by its address, and the lane of the copy (row 16) asks for
 * this unit's photos by the id of the listing. A line goes only when it is that request of that listing and nothing else: how long it
 * took, and how long each step of the server took. The id anywhere else, or one more word on that line, is still found.
 */
export const besidesPhotos = (log: string, listing: string) =>
  log.replace(
    new RegExp(
      `^ ?GET /api/v1/listings/${listing}/photos\\?for=share 200 in ${TOOK}(?: \\(${STEP}: ${TOOK}(?:, ${STEP}: ${TOOK})*\\))?$`,
      "gm",
    ),
    "",
  );

/** The nine approved parts of the marked unit, as a buyer reads them; the building and the project by the names in the catalog. */
export const partsOf = (building: string, project: string) => [
  ...["Căn hộ", "3 phòng ngủ", "68,5 m²", `Toà ${building}`, `Dự án ${project}`],
  ...["Hướng Đông Nam", "Một phần nội thất", "Tầng trung", "3,25 tỷ"],
];
