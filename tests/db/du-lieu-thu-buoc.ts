// Every step of the guide (docs/van-hanh/du-lieu-thu.md) that writes, and what `make du-lieu-thu` does when it runs
// again after it (AC-2, round 4): it runs again and adds nothing, or it refuses before any write and says how to undo
// the step. Never a raw row level security error. The database cases are tests/db/du-lieu-thu-buoc.db.test.ts; the
// unit check that no writing step of the guide is missing from this list is in tests/du-lieu-thu.test.ts.

/** What the load does when it runs again after a step. */
export type AfterStep = "runs-again" | "refuses-locked" | "refuses-role";

export interface GuideStep {
  /** Stable id of the step, used by the database cases. */
  id: string;
  /** The guide's section number. */
  section: number;
  /** Words of the guide's «Thử» line this step is, found as written. */
  line: string;
  /** Steps of one numbered list run in order: a step runs every earlier step of its chain first. */
  chain?: string;
  after: AfterStep;
}

export const GUIDE_STEPS: readonly GuideStep[] = [
  { id: "view", section: 1, line: "lưu một **Góc nhìn**", after: "runs-again" },
  { id: "price", section: 2, line: "sửa Giá chào rồi lưu", after: "runs-again" },
  { id: "photo-add", section: 3, line: "bấm **Thêm ảnh**", chain: "photo", after: "runs-again" },
  {
    id: "photo-cover",
    section: 3,
    line: "**Đặt làm ảnh bìa**",
    chain: "photo",
    after: "runs-again",
  },
  { id: "photo-remove", section: 3, line: "**Xoá ảnh**", chain: "photo", after: "runs-again" },
  { id: "reveal", section: 4, line: "bấm «Hiện số» của một chủ nhà", after: "runs-again" },
  {
    id: "own-listing",
    section: 5,
    line: "Thêm một căn của mình",
    chain: "call",
    after: "runs-again",
  },
  {
    id: "own-owner",
    section: 5,
    line: "Gắn chủ nhà cho căn đó",
    chain: "call",
    after: "runs-again",
  },
  {
    id: "own-active",
    section: 5,
    line: "Đưa căn sang «Đang bán»",
    chain: "call",
    after: "runs-again",
  },
  {
    id: "own-call",
    section: 5,
    line: "Bấm Gọi, rồi chọn một kết quả",
    chain: "call",
    after: "runs-again",
  },
  { id: "fee", section: 6, line: "đổi Mức thuế phí của Phí môi giới rồi lưu", after: "runs-again" },
  { id: "floor", section: 7, line: "Gõ «Giá đáy mới» rồi lưu cuộc gọi", after: "runs-again" },
  { id: "import-write", section: 8, line: "ghi;", chain: "import", after: "runs-again" },
  { id: "import-undo", section: 8, line: "hoàn tác lần nạp", chain: "import", after: "runs-again" },
  { id: "send", section: 9, line: "bấm «Gửi cho khách» rồi «Chép tất cả»", after: "runs-again" },
  { id: "label", section: 10, line: "đổi một nhãn riêng", after: "runs-again" },
  { id: "field", section: 10, line: "thêm một Trường riêng", after: "runs-again" },
  { id: "match", section: 10, line: "ở Căn chờ khớp, bấm khớp", after: "runs-again" },
  { id: "invite", section: 11, line: "mời người, như ở phần Đăng nhập", after: "runs-again" },
  { id: "role", section: 11, line: "đổi vai của một người mẫu", after: "refuses-role" },
  {
    id: "lock",
    section: 13,
    line: "Quản trị sàn khoá «[Tên] Đầu chủ thử»",
    chain: "lock",
    after: "refuses-locked",
  },
  {
    id: "hand-over",
    section: 13,
    line: "Trưởng nhóm bàn giao hàng",
    chain: "lock",
    after: "refuses-locked",
  },
  {
    id: "undo-hand-over",
    section: 13,
    line: "Trưởng nhóm hoàn tác lần bàn giao",
    chain: "lock",
    after: "refuses-locked",
  },
  {
    id: "unlock",
    section: 13,
    line: "Quản trị sàn mở khoá «[Tên] Đầu chủ thử»",
    chain: "lock",
    after: "runs-again",
  },
];

// Sections whose writing steps have no case yet, each with why. Row 18b is not on main: its steps cannot be taken here.
export const STEPS_WAITING: Readonly<Record<number, string>> = {
  14: "18b chờ PR #316 gộp: gỡ hàng và xoá liên hệ chưa có trên main",
};

// A «Thử» line that writes: a verb of the product's writes at its start, after its number or after the role that acts.
const WRITES =
  /^(?:(?:Quản trị sàn|Trưởng nhóm|Đầu chủ|Đầu khách)\s+)?(?:bấm|sửa|lưu|thêm|gắn|đưa|đổi|gõ|ghi|hoàn tác|mời|khoá|mở khoá|bàn giao|gỡ|xoá|\*\*Đặt|\*\*Xoá|.*\bbấm )/i;

/** The «Thử» lines of the guide that write, by section, as written. */
export function writingLines(guide: string): { section: number; line: string }[] {
  const out: { section: number; line: string }[] = [];
  let section = 0;
  let inTry = false;
  for (const raw of guide.split("\n")) {
    const head = /^### (\d+)\. /.exec(raw);
    if (head) {
      section = Number(head[1]);
      inTry = false;
      continue;
    }
    if (/^## /.test(raw)) {
      section = 0;
      continue;
    }
    if (/^- \*\*Thử/.test(raw)) {
      inTry = true;
      continue;
    }
    if (/^- \*\*/.test(raw)) inTry = false;
    const item = /^ {2,}(?:- |)(.+)$/.exec(raw);
    if (section && inTry && item && WRITES.test(item[1]!.replace(/^\d+\.\s*/, "")))
      out.push({ section, line: item[1]!.trim() });
  }
  return out;
}
