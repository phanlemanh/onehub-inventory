// Row ZL-4 (so-co-zalo-va-ket-ban, AC-10, eval E10): the words of an owner on Zalo are written once. The three screens show
// one block, so a sentence that stands in a second file is a screen that began to say it its own way. The pieces are copied
// by hand from the state table the owner of the product approved; what the inbox said before this row stays in its file.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const BLOCK = "src/modules/messaging/ui/person/copy.ts";
const INBOX = "src/modules/messaging/ui/inbox/copy.ts";
const GREETING = "src/modules/messaging/greeting.ts";
/** A buyer has sentences of their own (row ZL-8a, approved in its state table), written once too: these two share a piece with the owner's. */
const BUYERS = "src/modules/messaging/buyer-copy.ts";
const SAID_TO_BUYERS_TOO = ["đã đổi. Tìm lại trên", "hết lượt tìm"];

const WRITTEN: [file: string, words: string[]][] = [
  [
    BLOCK,
    [
      "Chưa kết bạn với",
      "Đã là bạn với",
      "đã mời kết bạn với",
      "đã mời, đang chờ trả lời",
      "chưa rõ đã kết bạn chưa",
      "Chưa rõ lời mời đã đi chưa",
      "không cho biết lời mời trước đã đi chưa",
      "Viết lời chào trước khi gửi",
      "Lời chào dài quá",
      "sàn đã hết lượt mời kết bạn",
      "đang gửi lời mời…",
      "Đã mời kết bạn",
      "Chưa mời được:",
      "từ chối lời mời này",
      "Chỉ kết bạn được với",
      "đã đổi. Tìm lại trên",
      "ở số khác của",
    ],
  ],
  [
    INBOX,
    [
      "đang gắn với một liên hệ khác",
      "chặn tìm bằng số",
      "hết lượt tìm",
      "đã hết phiên",
      "đang mất kết nối",
      "không thấy tên bạn",
    ],
  ],
  [GREETING, ["xin kết bạn để tiện trao đổi"]],
];

function read(dir: string): [string, string][] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return read(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)
      ? [[path, readFileSync(join(ROOT, path), "utf8")] as [string, string]]
      : [];
  });
}
const files = read("src");
const holding = (words: string, all = files) =>
  all.filter(([, text]) => text.normalize("NFC").includes(words)).map(([path]) => path);

describe("the words of the block stand in one file", () => {
  it.each(WRITTEN.flatMap(([file, words]) => words.map((said) => [said, file] as const)))(
    "«%s»",
    (said, file) => {
      const wanted = SAID_TO_BUYERS_TOO.includes(said) ? [BUYERS, file] : [file];
      expect(holding(said).sort(), "a second file says it its own way").toEqual(wanted);
    },
  );

  it("break: a screen that writes one of them itself is seen", () => {
    const own: [string, string] = ["src/a-screen.tsx", "<p>Chưa kết bạn với Zalo của sàn.</p>"];
    expect(holding("Chưa kết bạn với", [...files, own])).toEqual([BLOCK, own[0]]);
  });
});
