// Who may see and change a unit's photos (row 15, design §3): the TypeScript twin of the database functions
// app.can_see_unit_internal and app.can_change_unit_photos (db/migrations/024_anh_cua_can.sql). The database decides;
// this twin only hides buttons the database would refuse. Both are checked against the same written case table,
// bang-quyen-anh.json, so they cannot drift apart unseen.
import type { PhotoDrawer } from "./rules";

/** A permission scope of the permission table: company-wide, one's own units, or none. */
export type PhotoScope = "company" | "own" | null;

export interface PhotoViewer {
  /** The session's scope of viewUnitPhotos, viewInternalPhotos and manageUnitPhotos. */
  view: PhotoScope;
  viewInternal: PhotoScope;
  manage: PhotoScope;
  userId: string;
}

/** Whether the viewer sees the Internal drawer of a unit whose open listing is kept by `keeper` (null: nobody). */
export function canSeeInternal(viewer: PhotoViewer, keeper: string | null): boolean {
  if (viewer.viewInternal === "company") return true;
  return viewer.viewInternal === "own" && keeper !== null && keeper === viewer.userId;
}

/** Whether the viewer may upload, remove, set the cover of or move photos of one drawer of the unit. */
export function canChangePhotos(
  viewer: PhotoViewer,
  keeper: string | null,
  drawer: PhotoDrawer,
): boolean {
  if (viewer.manage === "company") return true;
  if (viewer.manage !== "own") return false;
  return keeper === viewer.userId || (keeper === null && drawer === "Sendable");
}
