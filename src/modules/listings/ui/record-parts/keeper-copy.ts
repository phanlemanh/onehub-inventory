// Words of row 18d (nhan-can-va-doi-nguoi-giu): the claim button at the foot of an unkept unit's record and the
// change-keeper box of the record's «…», as the state table of _acceptance/nhan-can-va-doi-nguoi-giu/design.md §3
// fixed them. Concept words come from the labels (label(...)); the sentences around them are written here.
import { label } from "@/modules/company-config";

const lower = (noun: string) => noun.toLocaleLowerCase("vi");

export const KEEPER_COPY = {
  claim: () => label("ClaimListing"),
  change: () => label("ChangeListAgent"),
  /** The «…» item opens the box: the action's word and an ellipsis. */
  changeItem: () => `${label("ChangeListAgent")}…`,
  saving: "Đang lưu…",
  nobody: () => label("NoListAgent"),
  keepingNow: () => lower(label("KeepingNow")),
  /** The box's title: the action and the unit. */
  title: (unit: string) => `${label("ChangeListAgent")} ${unit}`,
  /** The chooser's name, read by a screen reader. */
  chooser: () => label("ListAgent"),
  claimed: (unit: string) => `Đã ${lower(label("ClaimListing"))} ${unit}.`,
  claimedLate: (unit: string, name: string) => `${unit} vừa được ${name} nhận.`,
  changed: (unit: string, name: string | null) =>
    name === null
      ? `Đã để ${unit} ${lower(label("NoListAgent"))}.`
      : `Đã ${lower(label("ChangeListAgent"))} ${unit} sang ${name}.`,
  changedMeanwhile: (unit: string, name: string) => `${unit} vừa được đổi cho ${name}.`,
  recipientLocked: (name: string) => `${name} vừa bị khoá — chọn người khác.`,
  recipientNotListAgent: (name: string) =>
    `${name} không còn là ${label("ListAgent")} — chọn người khác.`,
  closed: (unit: string) => `${unit} đã đóng, không ${lower(label("ChangeListAgent"))} được.`,
  gone: (unit: string) => `${unit} không còn trong kho.`,
  noListAgents: () => `${label("Company")} chưa có ${label("ListAgent")} nào đang làm.`,
  /** The keeper chosen is the one who keeps it now (submit stays pressable, design/decisions.yaml submit-not-disabled). */
  sameKeeper: (name: string | null, unit: string) =>
    name === null
      ? `${label("NoListAgent")} ${unit} — chọn một ${label("ListAgent")}.`
      : `${name} đang giữ ${unit} — chọn người khác.`,
  readFailed: (unit: string) => `Chưa đọc được người giữ ${unit}. Bạn thử lại sau.`,
  offline: "Chưa gửi được — kiểm tra mạng rồi bấm lại.",
  claimFailed: (unit: string) => `Chưa nhận được ${unit}. Bạn thử lại sau.`,
  changeFailed: (unit: string) => `Chưa đổi được người giữ ${unit}. Bạn thử lại sau.`,
} as const;
