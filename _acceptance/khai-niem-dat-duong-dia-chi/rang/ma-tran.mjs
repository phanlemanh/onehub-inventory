// Matrix of row DT-4 (khai-niem-dat-duong-dia-chi), written before the ontology change. Every measure of
// rang/khai-niem.mjs and rang/cot-danh-muc.sh reads its elements from here; none lists them again. The comment block at
// the head of evals.yaml says the same in words.

/** Value sets of the two new enum properties, in the order of the YAML. */
export const TAP_GIA_TRI = {
  LotShape: ["Regular", "WidensToBack", "NarrowsToBack", "Irregular"],
  RoadFrontageType: ["City Street", "Private Road", "Car Alley", "Motorbike Alley"],
};

/** AC-1: the company's pending project. */
export const DU_AN_CHO = {
  entity: "PendingSubdivision",
  required: ["id", "companyId", "name", "createdAt"],
  optional: ["subdivisionKey", "matchedAt", "retiredAt"],
  ref: ["subdivisionKey", "Subdivision"],
  rule: "pending-subdivision-one-spelling",
  // The three things the rule says, as words its description must hold.
  ruleSays: ["one normalised spelling", "matched once", "company's own name"],
  later: "DT-5",
  unchanged: "ontology/entities/PendingUnit.yaml",
};

/** AC-2: five lot properties of Unit. `values` names a set of TAP_GIA_TRI. */
export const DAT = [
  { name: "lotSizeArea", reso: "LotSizeArea", display: "area" },
  { name: "buildingAreaTotal", reso: "BuildingAreaTotal", display: "area" },
  { name: "lotWidth", display: "none" },
  { name: "lotDepth", display: "none" },
  { name: "lotShape", display: "select", values: "LotShape" },
];
export const GIU_NGUYEN = { entity: "Unit", property: "livingArea", reso: "LivingArea" };

/** AC-3: road of a row (Building) and of a unit; a unit also has its open sides. */
export const DUONG_DAY = [
  { name: "streetName", reso: "StreetName", display: "text" },
  { name: "roadFrontageType", reso: "RoadFrontageType", display: "select", values: "RoadFrontageType" },
  { name: "roadWidth", display: "none" },
];
export const DUONG_CAN = [
  ...DUONG_DAY,
  { name: "openSides", display: "count", type: "integer", min: 1, max: 3 },
];
export const LUAT_DAY = {
  entity: "Building",
  id: "street-of-row",
  says: ["applies to every unit in the row", "only when it differs"],
};

/** AC-4: street number on the unit; the address is a glossary concept, never a stored property. */
export const DIA_CHI = {
  property: { name: "streetNumber", reso: "StreetNumber", display: "text" },
  term: "UnparsedAddress",
  termSays: ["tên gọi", "không bao giờ là khoá"],
  noProperty: ["address", "unparsedAddress", "fullAddress"],
  rules: ["address-is-a-name", "street-number-internal"],
  publicFile: "src/modules/sharing/public-unit.ts",
  publicList: "PUBLIC_UNIT_FIELDS",
};

/** AC-5: three subtypes of Unit. Each `fields` list is the whole set: the shared fields, then the subtype's own. */
export const TRUONG_CHUNG = [
  "buildingName",
  "unitNumber",
  "propertyType",
  "propertySubType",
  "livingArea",
  "directionFaces",
];
export const LOAI_CON = {
  Apartment: { values: ["Condominium"], own: ["floor", "stack", "bedroomsTotal"] },
  LowRise: {
    values: ["Townhouse", "Single Family Residence"],
    own: [
      "stories",
      "finishLevel",
      "lotPosition",
      "lowRiseType",
      "bedroomsTotal",
      "lotSizeArea",
      "buildingAreaTotal",
      "lotWidth",
      "lotDepth",
      "lotShape",
      "streetName",
      "roadFrontageType",
      "roadWidth",
      "openSides",
      "streetNumber",
    ],
  },
  Land: {
    values: ["Unimproved Land"],
    own: [
      "lotPosition",
      "lotSizeArea",
      "lotWidth",
      "lotDepth",
      "lotShape",
      "streetName",
      "roadFrontageType",
      "roadWidth",
      "openSides",
      "streetNumber",
    ],
  },
};
export const truongCua = (loai) => [...TRUONG_CHUNG, ...LOAI_CON[loai].own];
export const GIA_TRI_SUB_TYPE = ["Condominium", "Townhouse", "Single Family Residence", "Unimproved Land"];
/** The red side of E5: an unknown field in a list stops the display generator with this line. */
export const TRUONG_LA = { subtype: "LowRise", field: "viewHo", message: "LowRise: unknown field viewHo" };

/** AC-6: the thirteen new concepts (glossary + label), with their stand against RESO. */
export const KHAI_NIEM = [
  { code: "PendingSubdivision", own: true },
  { code: "LotSizeArea", reso: "LotSizeArea" },
  { code: "BuildingAreaTotal", reso: "BuildingAreaTotal" },
  { code: "LotWidth", own: true },
  { code: "LotDepth", own: true },
  { code: "LotShape", own: true },
  { code: "StreetName", reso: "StreetName" },
  { code: "RoadFrontageType", reso: "RoadFrontageType" },
  { code: "RoadWidth", own: true },
  { code: "OpenSides", own: true },
  { code: "StreetNumber", reso: "StreetNumber" },
  { code: "UnparsedAddress", reso: "UnparsedAddress" },
  { code: "LowRise", own: true },
];
/** Value labels: code → [set, value, reso or null (own)]. */
export const NHAN_GIA_TRI = {
  LotShapeRegular: ["LotShape", "Regular", null],
  LotShapeWidensToBack: ["LotShape", "WidensToBack", null],
  LotShapeNarrowsToBack: ["LotShape", "NarrowsToBack", null],
  LotShapeIrregular: ["LotShape", "Irregular", null],
  RoadFrontageCityStreet: ["RoadFrontageType", "City Street", "RoadFrontageType.CityStreet"],
  RoadFrontagePrivateRoad: ["RoadFrontageType", "Private Road", "RoadFrontageType.PrivateRoad"],
  RoadFrontageCarAlley: ["RoadFrontageType", "Car Alley", null],
  RoadFrontageMotorbikeAlley: ["RoadFrontageType", "Motorbike Alley", null],
};
/** RESO names a new concept must never carry: close in RESO, different in meaning. */
export const CAM_RESO = ["FrontageLength", "FrontageType", "RoadSurfaceType", "CrossStreet", "LotSizeDimensions"];

/** AC-7: generated files and the new names they export. */
export const TEP_SINH = ["src/generated/ontology.ts", "src/generated/labels.ts", "src/generated/display.ts"];
export const KIEU_MOI = {
  "src/generated/ontology.ts": [
    "PendingSubdivision",
    "UnitLotShape",
    "UnitRoadFrontageType",
    "BuildingRoadFrontageType",
    "isApartment",
    "isLowRise",
    "isLand",
  ],
  "src/generated/display.ts": ["UNIT_FIELD_SETS"],
};

/** AC-8: places this row does not touch, and the named exceptions. */
export const KHONG_CHAM = ["src/app/", "src/modules/", "src/components/", "src/lib/", "design/", "tools/"];
export const NGOAI_LE_TU_DO = ["tools/design_codegen.py", "tests/design-check.test.ts"];
export const MIGRATION_MOI = /^db\/migrations\/055_[a-z0-9_]+\.sql$/;
export const REPO_SETUP = ["tools/ontology_codegen.py", "tools/wiki_lint.py"];
export const KHOA_GIU = ["pref", "en", "reso", "own", "kind"];

/** AC-11: catalog columns. `values` names a set of TAP_GIA_TRI; `min0` says the column refuses a negative. */
export const COT_DANH_MUC = {
  catalog_units: [
    { col: "lot_size_area", type: "numeric", min0: true },
    { col: "building_area_total", type: "numeric", min0: true },
    { col: "lot_width", type: "numeric", min0: true },
    { col: "lot_depth", type: "numeric", min0: true },
    { col: "lot_shape", type: "text", values: "LotShape" },
    { col: "street_name", type: "text" },
    { col: "road_frontage_type", type: "text", values: "RoadFrontageType" },
    { col: "road_width", type: "numeric", min0: true },
    { col: "open_sides", type: "integer", between: [1, 3] },
    { col: "street_number", type: "text" },
  ],
  catalog_buildings: [
    { col: "street_name", type: "text" },
    { col: "road_frontage_type", type: "text", values: "RoadFrontageType" },
    { col: "road_width", type: "numeric", min0: true },
  ],
};
export const BAI_DANH_MUC = {
  file: "tests/db/danh-muc.db.test.ts",
  keys: [...new Set(Object.values(COT_DANH_MUC).flat().map((c) => c.col))],
  lines: Object.values(COT_DANH_MUC).flat().length,
};

/** AC-9: entity pages. */
export const TRANG_MOI = { file: "pending-subdivision.md", entity: "PendingSubdivision" };
export const MUC_TRANG = ["Definition", "Rules", "Where in the code", "History"];
export const TRANG_SUA = {
  "unit.md": [...DAT.map((p) => p.name), ...DUONG_CAN.map((p) => p.name), DIA_CHI.property.name, ...Object.keys(LOAI_CON)],
  "building.md": DUONG_DAY.map((p) => p.name),
};

/** E12: nine breaks, each on a copy, each red with its pinned message (E1–E6, E9, E10, and E5's generator side). */
export const SO_CA_PHA = 9;
