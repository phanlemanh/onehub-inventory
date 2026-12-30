// Taking the pictures of E12 twice so that they can be compared point by point. The signed script (anh.pw.ts of the record
// hom-nay-dung-khung-chung) is not touched: it draws the names of its made-up brokerages from the clock and the ids of its units at
// random, and at 768 a longer name makes the whole page wider, while the order of Today follows the ids. Loaded beside Playwright
// alone (NODE_OPTIONS=--import=<this file>), this gives every run the names and the order of the signed pictures. The product's own
// server runs without it.
import { createRequire } from "node:module";
import { join } from "node:path";

/** The two brokerages, as they are written on the signed pictures. */
const NAMES = [
  [/^\[Sàn thử thêm căn khung-anh-/, "[Sàn thử thêm căn khung-anh-1440-1-my8befic]"],
  [/^\[Sàn ZL [0-9a-f]{10}\]$/, "[Sàn ZL 72f441a865]"],
];
/** The place on Today of each unit, in the order the script makes them: as on the signed pictures. */
const PLACES = [3, 2, 1, 4, 5];
const id = (scene, place) => `00000000-0000-4000-${scene}-${String(place).padStart(12, "0")}`;
const made = { due: 0, asked: 0 };

/** What a fixture asks of the database, with the name or the id it leaves to chance written down. */
export function settled(text, values) {
  if (/^insert into companies \(name\) values \(\$1\)/.test(text)) {
    const found = NAMES.find(([like]) => like.test(values?.[0]));
    if (found) return [text, [found[1]]];
  }
  if (/^\s*insert into listings \(id, company_id, standard_status, list_price, legal_status,/.test(text)) {
    const place = PLACES[made.due++];
    if (!place) throw new Error("anh-cung-ten: more units than the signed pictures have");
    return [text.replace("gen_random_uuid()", `'${id("8000", place)}'::uuid`), values];
  }
  if (/^\s*insert into listings \(id, company_id, standard_status, list_price, list_agent_user_id,/.test(text))
    return [text.replace("gen_random_uuid()", `'${id("8001", (made.asked += 1))}'::uuid`), values];
  return [text, values];
}

if (process.argv.some((part) => /[\\/](?:@playwright|playwright)[\\/]/.test(part))) {
  const { Client } = createRequire(join(process.cwd(), "package.json"))("pg");
  const query = Client.prototype.query;
  Client.prototype.query = function (text, values, ...rest) {
    return typeof text === "string" ? query.call(this, ...settled(text, values), ...rest) : query.call(this, text, values, ...rest);
  };
}
