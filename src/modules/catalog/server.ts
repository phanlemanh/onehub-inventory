import "server-only";

// Server API of the catalog module (row 7d): statements that load a catalog into the shared catalog tables, run by
// the table owner — the API role only reads the shared catalog.
export { catalogLoadStatements, type Statement } from "./load-sql";
// Row 10: the units a company's listings offer, read on the caller's client inside its withCompany.
export {
  readCatalogUnits,
  readCatalogUnitsByKey,
  readUnitsAround,
  type CatalogUnitRead,
  type UnitAround,
  type QueryClient,
} from "./read-units";
// Row 11 (nhap-excel): a company code learned while importing a file, and its undo.
export { addCompanyUnitCode, retireCompanyUnitCode } from "./company-alias";
// Row DT-5a: project names for units the catalog does not have yet.
export { readCatalogProjectNames } from "./project-names";
// Row DT-6: the catalog read by project, tower and unit, for finding a unit by its place.
export {
  readPlaceBuildings,
  readPlaceProjects,
  readRowlessGroups,
  readRowlessUnits,
  readRowlessUnitsLike,
  readUnitKeysInEveryProject,
  readUnitsIn,
  readUnitsLike,
  type PlaceBuildingRow,
  type PlaceProjectRow,
} from "./place-read";
