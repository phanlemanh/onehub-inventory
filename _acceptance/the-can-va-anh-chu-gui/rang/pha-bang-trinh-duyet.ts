// The breaks of the scenes: one for each, so that a scene that can only be green is found out. Which scene, and the words it has to
// say. Run by pha.pw.ts in the copy of the tree; `pha.mjs vua` asks whether every one still fits the code, without a browser.
const M = "src/modules/messaging";

export type BrowserBreak = {
  /** The scenes of tests/e2e-db/the-can-anh-<of>.ts. */
  of: string;
  /** How the name of the scene starts. */
  scene: string;
  want: string;
  files?: [file: string, from: string, to: string][];
  /** The same, in the last definition of a function or a trigger in the migrations. */
  objects?: [object: string, from: string, to: string][];
};

export const BROWSER_BREAKS: Record<string, BrowserBreak> = {
  "E1 số căn trong chữ của thẻ": {
    of: "the",
    scene: "E1 ·",
    want: "internal field in card",
    files: [
      [
        "src/modules/sharing/unit-card.ts",
        "const text = copy!.copyText;",
        'const text = `${copy!.copyText}\\nCăn ${listing.unitNumber ?? ""}`;',
      ],
    ],
  },
  "E2 thẻ ở lại trên ô ghi chú": {
    of: "the",
    scene: "E2 · ghi chú không mang thẻ",
    want: "card in a note",
    files: [
      [`${M}/ui/inbox/write-box.tsx`, "const card = note ? null : chosen;", "const card = chosen;"],
    ],
  },
  "E2 một lần bấm đặt hai tin, lời gọi đi muộn": {
    of: "the",
    scene: "E2 · thấy trước",
    want: "sent twice",
    files: [
      [
        `${M}/ui/inbox/use-inbox.ts`,
        "        ...(card && { card: { listingId: card.listingId, digest: card.digest } }),\n      }),\n    );\n",
        "        ...(card && { card: { listingId: card.listingId, digest: card.digest } }),\n      }),\n    );\n    if (answer.ok && card) void this.ask(path, \"POST\", { requestId: crypto.randomUUID(), text: \"đi thêm\" });\n",
      ],
      // Zalo is called three seconds after it may be: whoever counts before the task has ended does not see this call.
      [
        "services/zalo/src/task-table.ts",
        "        void this.#start(held, connected.at);\n",
        "        setTimeout(() => void this.#start(held, connected.at), 3_000);\n",
      ],
    ],
  },
  "E2 trang mới không nhớ lần bấm của trang cũ": {
    of: "the",
    scene: "E2 · tải lại trang giữa chừng",
    want: "one press made two messages",
    files: [
      [
        // Asked for in two places, on the press and when the box is written in: the memory itself is what goes.
        `${M}/ui/inbox/kept-press.ts`,
        "read().find((one) => one.of === of)?.id;",
        "undefined;",
      ],
    ],
  },
  "E3 không so chữ đã xem lúc bấm": {
    of: "doi-can",
    scene: "E3 · căn đổi trước lúc bấm",
    want: "sent a card nobody saw",
    files: [
      [
        `${M}/card-store.ts`,
        "if (card && card.digest !== now.shown.digest)",
        "if (card && card.digest === null)",
      ],
    ],
  },
  "E3 dịch vụ nhận việc mà không hỏi căn": {
    of: "doi-can",
    scene: "E3 · căn đổi sau lúc bấm",
    want: "sent a card nobody saw",
    objects: [
      [
        "function app.messaging_refusal",
        "if v_talk.id is not null and p_kind = 'send-text' and p_task is not null then",
        "if false then",
      ],
    ],
  },
  "E4 đi theo chuyển hướng": {
    of: "xem",
    scene: "E4 · bốn địa chỉ xấu",
    want: "left the picture hosts",
    files: [["src/lib/pictures/read.ts", 'redirect: "manual"', 'redirect: "follow"']],
  },
  "E5 ảnh từ tin vào ngăn cho khách": {
    of: "them",
    scene: "E5 · cả nhóm vào một căn",
    want: "public photo from chat",
    files: [[`${M}/photo-store.ts`, 'listing, "Private", full', 'listing, "Public", full']],
  },
  "E6 ảnh từ tin tới khách": {
    of: "khach",
    scene: "E6 · ảnh vào Nội bộ",
    want: "chat photo reached a customer",
    files: [[`${M}/photo-store.ts`, 'listing, "Private", full', 'listing, "Public", full']],
  },
  "E6 hồ sơ không nói sẵn sàng bán hay chưa": {
    of: "khach",
    scene: "E6 · tính như ảnh tải tay",
    want: "the record says nothing of readiness",
    files: [
      [
        "src/modules/listings/ui/record-parts/ready.tsx",
        "if (!ready) return null;\n  const tx",
        "if (ready) return null;\n  const tx",
      ],
    ],
  },
  "E7 nuốt lỗi của một ảnh": {
    of: "loi",
    scene: "E7 · bảy cách",
    want: "said all were added",
    files: [
      [
        `${M}/ui/inbox/use-add-photos.ts`,
        'if (end === "in") got.add(id);',
        'if (end !== "full" && end !== "not-mine") got.add(id);',
      ],
    ],
  },
  "E8 xoá căn mà ảnh ở lại": {
    of: "xoa",
    scene: "E8 · xoá chủ nhà",
    want: "photo of a removed unit survived",
    objects: [
      [
        "trigger listing_photos_go_with_listing on listings",
        "when (old.removed_at is null and new.removed_at is not null)",
        "when (false)",
      ],
    ],
  },
  "E8 xoá mà không hỏi lại danh sách ảnh": {
    of: "hop-xoa",
    scene: "E8 · hộp xoá nêu",
    want: "erased on a list nobody saw",
    files: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        "if (readSent && !(await samePhotos()))",
        "if (false)",
      ],
    ],
  },
  "E8 có nút xoá khi chưa đọc được danh sách": {
    of: "hop-xoa",
    scene: "E8 · hộp xoá: danh sách",
    want: "erase before the list is read",
    files: [
      [
        "src/modules/contacts/ui/erase-dialog.tsx",
        'hideSubmit={reading && !busy ? "room" : unread}',
        "hideSubmit={false}",
      ],
    ],
  },
};
