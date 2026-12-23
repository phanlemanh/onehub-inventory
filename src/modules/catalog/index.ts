// Public, browser-safe API of the catalog module. Server code goes in ./server.ts.
// Sample data (roadmap row 1): compose catalog → listings → contacts by passing ids, see _acceptance/du-lieu-mau/design.md.
// Row 7d: the shared catalog stored like onehub-invest — keys, the unit-code reader, the code lookup.
export * from "./keys";
export * from "./lookup";
export * from "./sample";
export * from "./unit-code";
export * from "./resolve";
export * from "./directions";
// Row 12: codes one keystroke away from a typed code that finds no unit.
export * from "./near";
// Row NT-G: the low-rise sub-type rule and the reader of a public catalog file (pure; the load runs on the server).
export * from "./low-rise";
export * from "./catalog-file";
// Row DT-11: the projects of VNRE's list (pure; the load runs in db/scripts/nap-du-an-vnre.ts).
export * from "./project-sources";
// Row DT-11: the names of catalog projects, read on the caller's client like the code lookup above (no server guard, so a
// store that reads them is still tested without Next.js).
export * from "./project-names";
