// The byte store of a development machine, CI and a grading round (row 15, design §4): the table unit_photo_files,
// inside the caller's withCompany transaction, so the row rules of migration 024 decide who reads, adds and deletes.
import type { PhotoStore } from "./store";

export const dbPhotoStore: PhotoStore = {
  ready: true,
  async put(c, photo, size, data) {
    await c.query(
      "insert into unit_photo_files (photo_id, company_id, size, data) values ($1, $2, $3, $4)",
      [photo.id, photo.companyId, size, Buffer.from(data)],
    );
  },
  async remove(c, photo) {
    await c.query("delete from unit_photo_files where photo_id = $1", [photo.id]);
  },
  async read(c, photo, size) {
    const { rows } = await c.query(
      "select data from unit_photo_files where photo_id = $1 and size = $2",
      [photo.id, size],
    );
    const row = rows[0] as { data: Buffer } | undefined;
    return row ? { kind: "bytes", data: new Uint8Array(row.data) } : { kind: "gone" };
  },
};
