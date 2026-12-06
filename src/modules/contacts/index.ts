// Public, browser-safe API of the contacts module. Server code goes in ./server.ts.
// Sample data (roadmap row 1): compose catalog → listings → contacts by passing ids, see _acceptance/du-lieu-mau/design.md.
// Row 13 (`so-chu-nha`): the phone rule and the owners of a listing as the browser and the server share them.
export * from "./sample";
export * from "./phone";
export * from "./owners";
