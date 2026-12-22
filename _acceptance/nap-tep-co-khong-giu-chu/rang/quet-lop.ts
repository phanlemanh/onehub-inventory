// E5 of nap-tep-co-khong-giu-chu (AC-7): the class sweep of the company's own field kinds. A cell of each kind with extra
// words after its value, with and without a separator, goes through markTable as the preview and every batch read it;
// one line a kind and shape says where the extra words went. Exit 1 when any of them is lost.
import { fold } from "@/modules/company-config";
import { markTable, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";

const EXTRA = "chủ đi vắng";
const KINDS = [
  { kind: "text", name: "Tầm nhìn riêng", value: "view sông", options: [] },
  { kind: "number", name: "Số đo riêng", value: "85", options: [] },
  { kind: "date", name: "Ngày hẹn riêng", value: "12/11/2026", options: [] },
  { kind: "single_select", name: "Hạng riêng", value: "Loại A", options: ["Loại A", "Loại B"] },
  { kind: "boolean", name: "Có sổ riêng", value: "Có", options: [] },
] as const;
const SHAPES = [
  { shape: "có dấu phân cách", cell: (v: string) => `${v}, ${EXTRA}` },
  { shape: "không dấu phân cách", cell: (v: string) => `${v} ${EXTRA}` },
] as const;

const layer: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [],
  templates: [],
};

let lost = 0;
for (const k of KINDS)
  for (const s of SHAPES) {
    const cell = s.cell(k.value);
    const rows = [["TO-1", cell]];
    const choices: Choices = {
      ...NO_CHOICES,
      columns: {
        1: { target: { newField: { name: k.name, kind: k.kind, options: [...k.options] } } },
      },
    };
    const t = markTable(
      { headers: ["Mã căn", k.name], rows },
      {
        layer,
        today: "2026-12-22",
        units: new Map([[fold("TO-1"), { kind: "catalog", via: "catalog", unitKeys: ["k-to-1"] }]]),
        listed: new Set(),
      },
      choices,
    );
    const mark = t.cells[0]![1]!;
    const note = t.rows[0]!.note ?? "";
    const where =
      mark.mark === "ask"
        ? "câu hỏi"
        : String(mark.value ?? "").includes(EXTRA)
          ? "trường"
          : note.includes(EXTRA)
            ? "ghi chú"
            : "mất";
    if (where === "mất") lost += 1;
    console.log(`${k.kind} · ${s.shape} · «${cell}» → ${where}`);
  }
console.log(lost === 0 ? "không kiểu nào mất chữ" : `mất chữ: ${lost} dòng`);
process.exit(lost === 0 ? 0 : 1);
