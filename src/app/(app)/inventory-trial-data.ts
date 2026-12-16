// TRIAL of the inventory layout (owner, 2026-12-16: «Tạo bản thử cho tôi»). Not for merge as it stands.
// A made-up company that sells flats, townhouses and villas over twelve projects, so the long left column and the mixed
// types can be felt. Every name, code and price is invented; no person, no phone number. Pure and deterministic.
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { SAMPLE_COMPANY, type InventoryData } from "@/modules/listings";

type LowRise = NonNullable<Listing["lowRiseType"]>;
interface Block {
  complex: string;
  /** How many buildings (or rows of houses) the complex has. */
  buildings: number;
  kind: "flat" | LowRise;
}
interface Project {
  name: string;
  /** Short code that keeps building names apart between projects. */
  code: string;
  perBuilding: number;
  blocks: readonly Block[];
}

const LATER_NAMES = ["Cam", "Dừa", "Gấc", "Hồng", "Khế", "Lê", "Mận", "Na", "Ổi", "Quýt"] as const;

const PROJECTS: readonly Project[] = [
  {
    name: "[MAU] Đô thị An",
    code: "A",
    perBuilding: 3,
    blocks: [1, 2, 3, 4, 5, 6].map((n) => ({
      complex: `Khu Cao tầng ${n}`,
      buildings: 11,
      kind: "flat" as const,
    })),
  },
  {
    name: "[MAU] Đô thị Bình",
    code: "B",
    perBuilding: 3,
    blocks: [
      { complex: "Khu Liền kề 1", buildings: 20, kind: "Attached" },
      { complex: "Khu Liền kề 2", buildings: 20, kind: "Attached" },
      { complex: "Khu Shophouse", buildings: 20, kind: "Shophouse" },
      { complex: "Khu Biệt thự", buildings: 15, kind: "SemiDetached" },
      { complex: "Khu Cao tầng", buildings: 4, kind: "flat" },
    ],
  },
  ...LATER_NAMES.map((name, i): Project => ({
    name: `[MAU] Khu ${name}`,
    code: String.fromCharCode(67 + i),
    perBuilding: 4,
    blocks:
      i % 3 === 0
        ? [
            { complex: "Khu Nhà phố", buildings: 2 + (i % 3), kind: "Attached" },
            { complex: "Khu Biệt thự", buildings: 2, kind: "Detached" },
          ]
        : [
            { complex: "Khu Đông", buildings: 2 + (i % 3), kind: "flat" },
            { complex: "Khu Tây", buildings: 2, kind: "flat" },
          ],
  })),
];

/** A small fixed-seed generator, so every reload shows the same units. */
function seeded(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    int: (n: number) => Math.floor(next() * n),
    pick: <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!,
    chance: (p: number) => next() < p,
  };
}

const two = (n: number) => String(n).padStart(2, "0");
const STATUSES: readonly ListingStandardStatus[] = [
  "Active",
  "Active",
  "Active",
  "Active",
  "Active",
  "Active",
  "Pending",
  "Pending",
  "Incomplete",
  "Incomplete",
  "Closed",
  "Hold",
  "Withdrawn",
];
const FACES = ["Đông", "Tây", "Nam", "Bắc", "Đông Nam", "Tây Bắc", "Đông Bắc", "Tây Nam"] as const;
const FLATS = [
  { area: 43.2, bedrooms: 1 },
  { area: 54.2, bedrooms: 1 },
  { area: 68.5, bedrooms: 2 },
  { area: 75, bedrooms: 2 },
  { area: 82.3, bedrooms: 2 },
  { area: 96.8, bedrooms: 3 },
] as const;
const ROW_CODE: Readonly<Record<LowRise, string>> = {
  Attached: "LK",
  Shophouse: "SH",
  SemiDetached: "BT",
  Quad: "BT",
  Detached: "BT",
};
const VILLAS: readonly LowRise[] = ["SemiDetached", "Quad", "Detached"];

/** Owner, 2026-12-16: a street is not the unit code. Streets carry their own numbers, apart from the rows' numbers. */
const STREETS_FROM = 11;
const streetOf: Record<string, string> = {};

const round = (vnd: number) => Math.round(vnd / 10_000_000) * 10_000_000;

function buildTrial(): InventoryData {
  const r = seeded(20261216);
  const current: Listing[] = [];
  const listingUnits: InventoryData["listingUnits"] = [];
  const units: InventoryData["units"] = [];
  const keepers: InventoryData["keepers"] = {};
  let n = 0;
  for (const project of PROJECTS) {
    const rowsSoFar: Record<string, number> = {};
    for (const [blockAt, block] of project.blocks.entries())
      for (let b = 1; b <= block.buildings; b += 1) {
        const flat = block.kind === "flat";
        const prefix = flat ? "" : ROW_CODE[block.kind as LowRise];
        const row = (rowsSoFar[prefix] ?? 0) + 1;
        rowsSoFar[prefix] = row;
        const building = flat ? `${project.code}${blockAt + 1}.${two(b)}` : `${prefix}${two(row)}`;
        const street =
          prefix === "LK"
            ? `Đường ${STREETS_FROM + Math.floor((row - 1) / 2)}`
            : `Đường Hải Âu ${1 + Math.floor((row - 1) / 3)}`;
        const seen = new Set<string>();
        for (let i = 0; i < project.perBuilding; i += 1) {
          const floor = 3 + r.int(22);
          const unitNumber = flat
            ? `${two(floor)}${two(1 + r.int(12))}`
            : `${building}-${two(i * 4 + 1 + r.int(4))}`;
          if (seen.has(unitNumber)) continue;
          seen.add(unitNumber);
          n += 1;
          const id = `4d415500-0016-4000-8000-${n.toString(16).padStart(12, "0")}`;
          const upi =
            `urn:onehub:upi:mau:thu:${project.code}:${building}:${unitNumber}`.toLowerCase();
          const lowRise = flat
            ? undefined
            : VILLAS.includes(block.kind as LowRise)
              ? r.pick(VILLAS)
              : (block.kind as LowRise);
          const villa = lowRise !== undefined && VILLAS.includes(lowRise);
          const size = r.pick(FLATS);
          const area = flat ? size.area : villa ? 150 + r.int(150) : 60 + r.int(60);
          const price = round(
            area * (flat ? 48 + r.int(22) : villa ? 120 + r.int(60) : 110 + r.int(50)) * 1_000_000,
          );
          const status = r.pick(STATUSES);
          const bare = status === "Incomplete" && r.chance(0.6);
          const listing: Listing = {
            id,
            companyId: SAMPLE_COMPANY.id,
            buildingName: building,
            subdivisionName: project.name,
            unitNumber,
            standardStatus: status,
            originalEntryTimestamp: `2026-11-${two(1 + (n % 28))}T09:00:00+07:00`,
            lastConfirmedAt: `2026-12-${two(1 + (n % 15))}T09:00:00+07:00`,
            version: 1,
            ...(bare ? {} : { listPrice: price }),
            ...(r.chance(0.8) ? { feeInclusion: r.chance(0.7) ? "Included" : "Excluded" } : {}),
            ...(status === "Closed" ? { closePrice: price, closeDate: "2026-12-01" } : {}),
            ...(lowRise
              ? {
                  lowRiseType: lowRise,
                  stories: villa ? 3 : 4 + r.int(2),
                  lotPosition: r.pick(["Corner", "Interior", "Interior", "EndUnit"] as const),
                  finishLevel: r.pick(["Shell", "ExteriorFinished", "BasicFinished"] as const),
                }
              : {}),
          };
          current.push(listing);
          if (!flat) streetOf[id] = street;
          listingUnits.push({ listingId: id, upi });
          units.push({
            upi,
            unitNumber,
            buildingName: building,
            subdivisionName: project.name,
            complexName: block.complex,
            livingArea: area,
            directionFaces: r.pick(FACES),
            propertySubType: flat ? "Condominium" : villa ? "Single Family Residence" : "Townhouse",
            ...(flat ? { floor: String(floor), bedroomsTotal: size.bedrooms } : {}),
          });
          keepers[id] =
            n % 5 === 0
              ? null
              : n % 3 === 0
                ? { kind: "viewer" }
                : { kind: "other", name: `[Tên] ${two((n % 7) + 1)}` };
        }
      }
  }
  return { current, earlier: [], listingUnits, units, keepers };
}

const TRIAL = buildTrial();

/** The trial company's inventory, in the shape the database read gives. */
export function trialInventoryData(): InventoryData {
  return TRIAL;
}

/** The street each low-rise unit stands on, by listing. */
export function trialStreets(): Readonly<Record<string, string>> {
  return streetOf;
}

/** A made-up fee schedule, so the net-to-seller column has something to show. */
export const TRIAL_FEES = [{ rateBasisPoints: 250, included: true }] as const;
