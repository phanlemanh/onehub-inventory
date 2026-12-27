// Every sentence of the screen the company layer screen (row 7e), in one file for the reviewer (design/language.md).
// Concept names — the screen, the five parts, the add, rename, match and retire buttons — come from label().
import { FRAME_COPY } from "@/components/templates/frame-copy";
import type { ConceptCode } from "@/generated/labels";

import { label } from "../index";
import type { FieldKind } from "../rules";
import type { LayerPart, LayerProblem } from "../layer-types";

const projectWord = () => label("Subdivision").toLocaleLowerCase("vi");

/** The five parts shown as a grid (row 7e), named as the API names them (`/api/v1/company-layer/<part>`). */
export const GRID_PARTS = [
  "labels",
  "fields",
  "aliases",
  "pending-units",
  "templates",
] as const satisfies readonly LayerPart[];
export type GridPart = (typeof GRID_PARTS)[number];
/** Every part of the screen, in the order of the second column: the grid parts, the projects the company made
 * (row DT-11, link-project.tsx) after the units that wait, then the fee part (row 19), named as its API is. */
export const LAYER_PARTS_SHOWN = [
  "labels",
  "fields",
  "aliases",
  "pending-units",
  "pending-projects",
  "templates",
  "fee-schedule",
] as const;
export type ShownPart = (typeof LAYER_PARTS_SHOWN)[number];

/** The company layer screen's address. */
export const LAYER_ROUTE = "/company-layer";

/** The part a request opens: `?part=` when it names a part, else the first one. A repeated `?part=` keeps its first
 * value. */
export function layerPartFrom(query: Record<string, string | string[] | undefined>): ShownPart {
  const raw = query["part"];
  const asked = Array.isArray(raw) ? raw[0] : raw;
  return (LAYER_PARTS_SHOWN as readonly unknown[]).includes(asked)
    ? (asked as ShownPart)
    : "labels";
}

/** The address of one part: the first part at the screen's own address, every other with `?part=`. */
export function layerPartHref(part: ShownPart): string {
  return part === "labels" ? LAYER_ROUTE : `${LAYER_ROUTE}?part=${part}`;
}

/** Region states a development build may open with `?state=`, like the inventory's. */
export const FORCED_STATES = ["loading", "empty", "error", "partial", "forbidden"] as const;
export type ForcedState = (typeof FORCED_STATES)[number];

/** The forced state asked for by `?state=`, honoured only outside production so users never see a fake state. */
export function forcedStateFrom(param: unknown, env: string | undefined): ForcedState | undefined {
  if (env === "production") return undefined;
  return (FORCED_STATES as readonly unknown[]).includes(param) ? (param as ForcedState) : undefined;
}

/** The concept each part is named by in the label table. */
export const PART_TITLE: Record<ShownPart, ConceptCode> = {
  labels: "CompanyLabel",
  fields: "CustomField",
  aliases: "ValueDictionary",
  "pending-units": "PendingUnit",
  "pending-projects": "PendingSubdivision",
  templates: "ImportTemplate",
  "fee-schedule": "FeeSchedule",
};

export const LAYER_COPY = {
  screenWhy: "Những gì sàn đã gọi riêng, thêm riêng và nhớ riêng so với chuẩn chung.",
  partWhy: {
    labels: "Chữ sàn dùng thay tên cột chuẩn.",
    fields: "Cột sàn có mà chuẩn chung không có, hiện sau các cột chuẩn.",
    aliases: "Chữ sàn quen viết ứng với giá trị chuẩn nào.",
    "pending-units": "Những căn sàn có mà danh mục chung chưa có.",
    templates: "Dạng tệp Sheet đã nhập và cột nào đi vào đâu.",
  } satisfies Record<GridPart, string>,
  /**
   * Under the empty region's title: why the part is empty and where its items come from (ledger row
   * empty-state-actions, row VP13). `add` is the name of the add button at the head of the screen when the session may
   * press it, else null; `title` is the part's own name. No sentence names the import screen: a company admin cannot
   * import a file.
   */
  empty: {
    labels: (add: string | null) =>
      add
        ? `Chưa đặt chữ riêng nào. Bấm «${add}» ở đầu màn để đặt. Chữ riêng cũng sinh ra khi nhập bảng hàng.`
        : "Chưa đặt chữ riêng nào. Chữ riêng sinh ra khi người có quyền đặt, hoặc khi nhập bảng hàng.",
    fields: (add: string | null) =>
      add
        ? `Chưa có cột riêng nào. Bấm «${add}» ở đầu màn để thêm. Cột riêng cũng sinh ra khi nhập bảng hàng.`
        : "Chưa có cột riêng nào. Cột riêng sinh ra khi người có quyền thêm, hoặc khi nhập bảng hàng.",
    aliases: (add: string | null) =>
      add
        ? `Chưa có cặp chữ nào. Bấm «${add}» ở đầu màn để thêm. Các cặp chữ cũng sinh ra khi nhập bảng hàng.`
        : "Chưa có cặp chữ nào. Các cặp chữ sinh ra khi người có quyền thêm, hoặc khi nhập bảng hàng.",
    "pending-units": (_add: string | null, title: string) =>
      `Không có căn nào chờ khớp với danh mục. ${title} sinh ra khi nhập bảng hàng có căn danh mục chưa có.`,
    templates: () => "Chưa có mẫu nào. Mẫu sinh ra sau lần nhập bảng hàng đầu tiên.",
  } satisfies Record<GridPart, (add: string | null, title: string) => string>,
  col: {
    concept: "Khái niệm chuẩn",
    own: "Chữ của sàn",
    name: "Tên trường",
    kind: "Kiểu",
    options: "Lựa chọn",
    field: "Trường",
    raw: "Chữ sàn viết",
    value: "Giá trị chuẩn",
    code: "Mã sàn gõ",
    state: "Tình trạng",
    template: "Tên mẫu",
    columns: "Số cột",
    /** The project a pending unit belongs to (row NT-G), named by its concept. */
    project: label("Subdivision"),
  },
  kinds: {
    text: "Chữ",
    number: "Số",
    date: "Ngày",
    single_select: "Chọn một",
    boolean: "Có/không",
  } satisfies Record<FieldKind, string>,
  waiting: "Chờ khớp",
  matchedState: "Đã khớp",
  save: "Lưu",
  saving: "Đang lưu…",
  labelWhy: (inventory: string) =>
    `Chữ này thay tên chuẩn trên ${inventory} của sàn. Trang gửi khách vẫn dùng tên chuẩn.`,
  fieldWhy: (inventory: string) =>
    `Cột mới hiện trên ${inventory} sau các cột chuẩn. Kiểu không đổi được sau khi tạo.`,
  fieldEditWhy: "Đặt lại tên hay lựa chọn của cột. Kiểu giữ nguyên để giá trị cũ không sai.",
  aliasWhy: "Lần nhập sau, chữ này được đọc thành giá trị chuẩn đã chọn.",
  renameWhy: "Tên giúp nhận ra mẫu khi nhập lần sau.",
  wordsLabel: "Chữ của sàn",
  nameLabel: "Tên trường",
  kindLabel: "Kiểu",
  kindLocked: "Kiểu không đổi được sau khi tạo.",
  optionsLabel: "Lựa chọn, mỗi dòng một lựa chọn",
  conceptLabel: "Khái niệm chuẩn",
  fieldLabel: "Trường",
  rawLabel: "Chữ sàn viết",
  valueLabel: "Giá trị chuẩn",
  templateNameLabel: "Tên mẫu",
  pick: "Chọn",
  retireWhat: "Mục này thôi dùng từ nay. Giá trị đã có trên căn vẫn giữ và vẫn xem lại được.",
  retired: (name: string) => `Đã ngừng dùng ${name}`,
  added: (name: string) => `Đã thêm ${name}`,
  saved: (name: string) => `Đã lưu ${name}`,
  matching: "Đang khớp…",
  matched: (matched: number, waiting: number) => `Đã khớp ${matched} căn, còn ${waiting} căn chờ`,
  // Row NT-G: ticking pending units and giving them a project (state table ST-company-layer-*). `u` is the unit word
  // in lower case, from label() at the screen.
  /** The press that opens the project picker for the ticked rows. */
  assign: label("AssignPendingUnitProject"),
  /** The strip's count of ticked rows. */
  picked: (n: number, u: string) => `${n} ${u} đã chọn`,
  /** The name of one row's tick box, and of the header's. */
  pickLabel: (code: string, u: string) => `Chọn ${u} ${code}`,
  pickAllLabel: (u: string) => `Chọn tất cả ${u} đang hiện`,
  clear: "Bỏ chọn",
  /** Under the picker's title: what giving a project does; only a project of the catalog has units to match (DT-5). */
  assignWhy: (n: number, u: string, inCatalog: boolean) =>
    `${n} ${u} đã chọn sẽ thuộc ${projectWord()} này.${
      inCatalog ? ` Máy khớp ngay những ${u} có đúng một mã trong ${projectWord()} ấy.` : ""
    }`,
  /** The result once the server answered: how many matched, how many still wait. */
  assigned: (matched: number, waiting: number) => `Đã khớp ${matched} căn, còn chờ ${waiting}`,
  units: (n: number, u: string) => `${n} ${u}`,
  /** The picker was left half way: what is done, and what «Mở lại» goes on with. */
  assignLeft: (sent: number, left: number, u: string) =>
    `Đã gán ${sent} ${u}, còn ${left} ${u} chưa gán.`,
  assignFailed: "Chưa gán được. Các dòng vẫn đang chọn, bạn bấm lại sau ít phút.",
  /** A project must be chosen before the picker commits. */
  projectMissing: `Chọn một ${projectWord()} trong danh sách.`,
  failed:
    "Chưa lưu được. Máy chủ đang gặp lỗi, phần bạn đã gõ vẫn còn. Bạn bấm «Thử lại» sau ít phút.",
  /** The same, once the cell it was typed in was left; the words of the owner part (contacts, OWNER_COPY). */
  failedLater: "Máy chủ chưa làm được. Thử lại sau.",
} as const;

/** Where a refusal of the store shows in a form, and what it says: under its own field, or under the form. */
export const PROBLEM_COPY: Partial<Record<LayerProblem, { at: string; text: string }>> = {
  "name-empty": { at: "name", text: "Gõ tên cột như sàn vẫn gọi." },
  "name-too-long": { at: "name", text: "Tên dài quá 40 ký tự. Bạn rút gọn lại." },
  "name-taken": {
    at: "name",
    text: "Tên này trùng một cột đang có hay một nhãn của sàn (không kể dấu và chữ hoa). Bạn chọn tên khác.",
  },
  "options-count": { at: "options", text: "Cột chọn một cần từ 1 đến 30 lựa chọn." },
  "options-duplicate": { at: "options", text: "Có hai lựa chọn giống nhau. Bạn bỏ bớt một." },
  "options-not-allowed": { at: "options", text: "Chỉ cột chọn một mới có lựa chọn." },
  "field-limit": {
    at: "form",
    text: "Đã có 20 cột riêng đang dùng. Thôi dùng một cột trước khi thêm cột mới.",
  },
  "kind-unknown": { at: "kind", text: "Chọn một kiểu trong danh sách." },
  "kind-fixed": { at: "kind", text: "Kiểu không đổi được sau khi tạo." },
  "concept-unknown": { at: "concept", text: "Chọn một khái niệm trong danh sách." },
  "label-empty": { at: "words", text: "Gõ chữ sàn muốn dùng." },
  "label-too-long": { at: "words", text: "Chữ dài quá. Bạn rút gọn lại." },
  "raw-empty": { at: "raw", text: "Gõ chữ sàn quen viết." },
  "raw-too-long": { at: "raw", text: "Chữ dài quá 40 ký tự. Bạn rút gọn lại." },
  "value-not-in-set": { at: "value", text: "Giá trị này không có trong trường đã chọn." },
  "field-no-set": { at: "field", text: "Trường này không có tập giá trị để ghép." },
  taken: { at: "form", text: "Mục này đã có. Bạn sửa mục đang có thay vì thêm mới." },
  "not-found": { at: "form", text: "Mục này không còn. Tải lại trang để thấy bản mới nhất." },
};

/** The options of a field saved by someone else first; alone where its dialog was left, with nothing to choose any more. */
export const optionsTaken = (field: string): string =>
  `Người khác vừa sửa các lựa chọn của ${field}.`;
/** After a save refused because someone else saved first: the two buttons, word for word as on the Contacts screen. */
export const CONFLICT_COPY = {
  keepMine: "Giữ bản của tôi",
  useTheirs: "Dùng bản mới",
  /** The system does not record who edits a custom field, so no name is given. */
  options: (field: string): string =>
    `${optionsTaken(field)} Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa.`,
} as const;

/** Row DT-5: the project field, the same words wherever it stands. */
export const PROJECT_COPY = {
  hint: "Chọn hoặc gõ tên",
  searching: "Đang tìm…",
  searchFailed: "Chưa tìm được",
  retry: FRAME_COPY.retry,
  none: (name: string): string => `Chưa có ${projectWord()} «${name}»`,
  noneYet: "Gõ tên để tạo mới",
  /** Beside the name a company gave a project that is linked to one of the catalog (row DT-11). */
  inCatalogAs: (name: string): string => `${label("InCatalog")} là ${name}`,
  /** Where only the catalog's projects are offered and none is close to the name the list opened on (row DT-11). */
  typeToFind: `Gõ tên ${projectWord()} để tìm`,
  more: "Còn nữa, gõ thêm để thu hẹp",
  tooLong: (limit: number): string => `Tên ${projectWord()} dài nhất ${limit} ký tự`,
  /** Asked above the near names, before the row that makes a new project. */
  isItThis: `Có phải ${projectWord()} này?`,
  create: (name: string): string => `Tạo ${projectWord()} «${name}»`,
  notThisOne: (name: string): string => `Không phải — tạo ${projectWord()} «${name}»`,
  /** Text left in the field that is no project and no chosen row. */
  chooseOrBlank: "Chọn một dòng trong danh sách, hoặc để trống ô này",
  /** Why the server would not take the project sent, under the field. */
  refused: {
    "project-unknown": `${label("Subdivision")} này không còn. Chọn lại trong danh sách`,
    "project-ambiguous": `Có nhiều ${projectWord()} cùng tên. Chọn một dòng trong danh sách`,
    "project-name": `Tên này chưa dùng được. Gõ lại tên ${projectWord()}`,
  },
};

/** Row DT-11: the part of the projects the company made. `u` is the unit word in lower case, from label(). */
export const LINK_COPY = {
  why: (u: string): string =>
    `Những ${projectWord()} sàn tự tạo vì danh mục chung chưa có. Nối một lần thì mọi ${u} chuyển theo.`,
  empty: `${label("Company")} chưa tự tạo ${projectWord()} nào.`,
  col: {
    name: "Tên sàn đặt",
    units: (u: string): string => `Số ${u}`,
    catalog: `${label("Subdivision")} trong danh mục`,
  },
  /** On a row whose name a catalog project has too; nothing links them until a person does. */
  sameName: "Có trong danh mục",
  link: {
    open: label("LinkPendingSubdivision"),
    what: (n: number, name: string, u: string): string =>
      `${n} ${u} của «${name}» sẽ chuyển sang ${projectWord()} này. ${label("Company")} vẫn gõ được tên cũ.`,
    done: (r: { moved: number; heldBack: number }, to: string, u: string): string =>
      `Đã nối. ${r.moved} ${u} chuyển sang ${to}.${
        r.heldBack
          ? ` ${r.heldBack} ${u} còn chờ khớp vì ${u} trong danh mục đang có lần chào khác.`
          : ""
      }`,
    already: (to: string): string =>
      `${label("Subdivision")} này vừa được nối với «${to}». Đóng hộp để thấy danh sách mới.`,
    failed: "Chưa nối được. Lựa chọn của bạn vẫn còn, bạn bấm lại sau ít phút.",
  },
  unlink: {
    open: label("UnlinkPendingSubdivision"),
    title: (name: string): string => `${label("UnlinkPendingSubdivision")} ${name}?`,
    what: (n: number, u: string): string =>
      `${n} ${u} đến qua chỗ nối này về lại ${projectWord()} của sàn. Ở nguyên: ${u} đã được đổi ${projectWord()} sau khi nối, và lần chào vào thẳng ${u} của danh mục.`,
    busy: "Đang gỡ…",
    done: (r: { returned: number; stayed: number }, u: string): string =>
      `Đã gỡ. ${r.returned} ${u} về ${projectWord()} của sàn, ${r.stayed} ${u} ở nguyên.`,
    already: `${label("Subdivision")} này vừa được gỡ nối. Đóng hộp để thấy danh sách mới.`,
    failed: "Chưa gỡ được. Bạn bấm lại sau ít phút.",
  },
  gone: `${label("Subdivision")} này không còn. Đóng hộp để thấy danh sách mới.`,
};
