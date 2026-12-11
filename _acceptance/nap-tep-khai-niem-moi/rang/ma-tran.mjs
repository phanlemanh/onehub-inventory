// The full matrix of row NT-F (nap-tep-khai-niem-moi), written before the ontology change. Every measure in
// khai-niem.mjs reads its elements from here and counts them, so an assert count always equals the element count.
// Source: the head of evals.yaml and the answers of the scope gate (d-…-27 in decisions.jsonl).

/** The three import concepts (AC-1). Each has a glossary row and a label marked as our own. */
export const ON1 = {
  glossary: ["CompanyWorkArea", "ImportContext"],
  // Supplemented is a value of AttributeSource: its glossary layer is the AttributeSource row naming it.
  glossaryMentions: { AttributeSource: "Supplemented" },
  labels: ["CompanyWorkArea", "ImportContext", "SourceSupplemented"],
  entity: "CompanyWorkArea",
  // ImportContext lives in the glossary and labels; its list `contexts` on ImportRun comes with its column in NT-D, so
  // the measure asks that the definition names the three scopes and that ImportRun has no `contexts` yet.
  contexts: { term: "ImportContext", scopes: ["cả tệp", "một trang", "một cột"], entity: "ImportRun", property: "contexts" },
};

/** The nine source properties of Listing that take Supplemented (AC-1). */
export const NGUON_LISTING = [
  "livingAreaSource",
  "floorSource",
  "bedroomsTotalSource",
  "directionFacesSource",
  "propertySubTypeSource",
  "storiesSource",
  "finishLevelSource",
  "lotPositionSource",
  "lowRiseTypeSource",
];
export const GIA_TRI_NGUON = ["Typed", "File", "Supplemented"];

/** Closed value sets, as the owner approved them at the scope gate (Hỏi-5). */
export const TAP_GIA_TRI = {
  LowRiseType: ["Attached", "SemiDetached", "Quad", "Shophouse", "Detached"],
  FinishLevel: ["Shell", "ExteriorFinished", "BasicFinished", "Finished"],
  LotPosition: ["Corner", "Interior", "EndUnit"],
};

/** The six low-rise concepts (AC-2): glossary code, label code and where RESO stands. */
export const ON2 = [
  { code: "Stories", reso: "Stories" },
  { code: "FinishLevel", own: true },
  { code: "LotPosition", own: true },
  { code: "LowRiseType", own: true },
  { code: "ListingContractDate", reso: "ListingContractDate" },
  { code: "PurchaseContractPrice", own: true },
];

/** The new properties (AC-2). `values` names a set of TAP_GIA_TRI; none of them is required. */
export const THUOC_TINH = {
  Unit: [
    { name: "stories", reso: "Stories" },
    { name: "finishLevel", values: "FinishLevel" },
    { name: "lotPosition", values: "LotPosition" },
    { name: "lowRiseType", values: "LowRiseType" },
  ],
  Listing: [
    { name: "stories", reso: "Stories" },
    { name: "finishLevel", values: "FinishLevel" },
    { name: "lotPosition", values: "LotPosition" },
    { name: "lowRiseType", values: "LowRiseType" },
    { name: "listingContractDate", reso: "ListingContractDate" },
    { name: "purchaseContractPrice" },
  ],
};
export const NGUON_MOI = ["storiesSource", "finishLevelSource", "lotPositionSource", "lowRiseTypeSource"];

/** The 13 value labels (AC-2): label code → [concept, value]. */
export const NHAN_GIA_TRI = {
  LowRiseAttached: ["LowRiseType", "Attached"],
  LowRiseSemiDetached: ["LowRiseType", "SemiDetached"],
  LowRiseQuad: ["LowRiseType", "Quad"],
  LowRiseShophouse: ["LowRiseType", "Shophouse"],
  LowRiseDetached: ["LowRiseType", "Detached"],
  FinishShell: ["FinishLevel", "Shell"],
  FinishExteriorFinished: ["FinishLevel", "ExteriorFinished"],
  FinishBasicFinished: ["FinishLevel", "BasicFinished"],
  FinishFinished: ["FinishLevel", "Finished"],
  LotCorner: ["LotPosition", "Corner"],
  LotInterior: ["LotPosition", "Interior"],
  LotEndUnit: ["LotPosition", "EndUnit"],
  SourceSupplemented: ["AttributeSource", "Supplemented"],
};

/** The rule low-rise-type-sub-type on Unit (AC-2): each low-rise type → its RESO PropertySubType. */
export const LUAT_GHEP = { entity: "Unit", id: "low-rise-type-sub-type" };
export const CAP_GHEP = {
  Attached: "Townhouse",
  Shophouse: "Townhouse",
  SemiDetached: "Single Family Residence",
  Quad: "Single Family Residence",
  Detached: "Single Family Residence",
};

/** RESO names a new concept must not carry (AC-3). */
export const CAM_RESO = ["OriginalListPrice", "Furnished", "PropertyCondition", "Duplex", "Quadruplex"];

/** The row is the tower level of the catalog (AC-4). */
export const DAY = { label: "Building", alt: "Dãy", glossaryWord: "dãy", key: ["Unit", "buildingKey"], noEntity: ["Row"] };

/** Generated types (AC-5): 11 new, and the 5 older source types that now carry Supplemented. */
export const KIEU_MOI = [
  "CompanyWorkArea",
  "UnitFinishLevel",
  "UnitLotPosition",
  "UnitLowRiseType",
  "ListingFinishLevel",
  "ListingLotPosition",
  "ListingLowRiseType",
  "ListingStoriesSource",
  "ListingFinishLevelSource",
  "ListingLotPositionSource",
  "ListingLowRiseTypeSource",
];
export const KIEU_NGUON_CU = [
  "ListingLivingAreaSource",
  "ListingFloorSource",
  "ListingBedroomsTotalSource",
  "ListingDirectionFacesSource",
  "ListingPropertySubTypeSource",
];

/**
 * Folders the row must not touch (AC-7), and its three exceptions: ten added lines classed "value" in events.ts; the
 * new migration 033 (AC-11, owner chose 11/12); four added column names in the catalog test's readable list.
 */
export const KHONG_CHAM = ["db/migrations/", "src/app/", "src/modules/", "src/components/", "design/screens/", "tests/"];
export const MIGRATION_MOI = "db/migrations/033_can_thap_tang.sql";
export const BAI_DANH_MUC = {
  file: "tests/db/danh-muc.db.test.ts",
  keys: ["finish_level", "lot_position", "low_rise_type", "stories"],
};
export const NGOAI_LE = {
  file: "src/modules/listings/events.ts",
  keys: [
    "stories",
    "storiesSource",
    "finishLevel",
    "finishLevelSource",
    "lotPosition",
    "lotPositionSource",
    "lowRiseType",
    "lowRiseTypeSource",
    "listingContractDate",
    "purchaseContractPrice",
  ],
};

/** Label keys an older entry must keep (AC-8). */
export const KHOA_GIU = ["pref", "en", "reso", "own", "kind"];

/** Entity pages (AC-9): the new page and the words each changed page must say. */
export const TRANG_MOI = { file: "company-work-area.md", entity: "ontology/entities/CompanyWorkArea.yaml" };
export const MUC_TRANG = ["Definition", "Rules", "Where in the code", "History"];
export const TRANG_SUA = {
  "unit.md": ["stories", "finishLevel", "lotPosition", "lowRiseType"],
  "listing.md": ["stories", "finishLevel", "lotPosition", "lowRiseType", "listingContractDate", "purchaseContractPrice", "Supplemented"],
  "building.md": ["dãy"],
  "import-run.md": ["contexts"],
};
