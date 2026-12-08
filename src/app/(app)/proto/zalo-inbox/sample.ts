import { label } from "@/modules/company-config";

import type { Role } from "@/generated/ontology";

// Sample conversations of the Zalo inbox prototype: one Zalo account of the company, shared by its members (the owner's
// word of 2026-12-08, docs/zalo-inbox/quyet-dinh.md). No real person: names are [Tên], numbers 0900 000 0xx
// (.claude/rules/personal-data.md). Unit codes follow the sample inventory of the development machine.

export interface Member {
  id: string;
  name: string;
  role: Role;
}

/** The roles the prototype can look through. */
export const ROLES: Role[] = ["ListAgent", "TeamLead", "CompanyAdmin"];

export const MEMBERS: Member[] = [
  { id: "d", name: "[Tên] D", role: "ListAgent" },
  { id: "e", name: "[Tên] E", role: "ListAgent" },
  { id: "g", name: "[Tên] G", role: "TeamLead" },
  { id: "h", name: "[Tên] H", role: "CompanyAdmin" },
];

/** Who looks at the prototype, by role: the first member of that role. */
export function viewerFor(role: Role): Member {
  return MEMBERS.find((m) => m.role === role) ?? MEMBERS[0]!;
}

export const memberName = (id: string | null | undefined): string | undefined =>
  MEMBERS.find((m) => m.id === id)?.name;

export interface ChatMessage {
  id: string;
  /** owner: the other side; message: sent from the company's account; note: internal, never sent (SP-4). */
  kind: "owner" | "message" | "note";
  at: string;
  /** The member who pressed «Gửi» or wrote the note (SP-3: every outgoing message has one). */
  authorId?: string;
  text?: string;
  /** A unit card sent with «Kèm căn»: only the shareable fields (SP-4), built from the redaction rule. */
  unit?: SharedUnitCard;
  status?: "sent" | "seen";
  /** Photos the owner sent: placeholders in the prototype, real images from the channel later. */
  photos?: number;
}

export interface SharedUnitCard {
  code: string;
  building: string;
  area: string;
  price: string;
}

export interface OwnedUnit {
  code: string;
  building: string;
  status: string;
}

export interface Conversation {
  id: string;
  /** The contact of the company; null for a number the company does not know yet (the «Chưa giao» queue). */
  owner: string | null;
  phone: string;
  units: OwnedUnit[];
  assigneeId: string | null;
  state: "open" | "done";
  unread: number;
  lastAt: string;
  /** Another member who has this conversation open right now (collision notice). */
  viewingId?: string;
  messages: ChatMessage[];
}

export const CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    owner: "[Tên] A",
    phone: "0900 000 001",
    units: [
      { code: "S1.01-0905", building: "S1.01", status: "Đang chào" },
      { code: "S1.01-1101", building: "S1.01", status: "Tạm giữ" },
    ],
    assigneeId: "d",
    state: "open",
    unread: 2,
    lastAt: "08:12",
    viewingId: "g",
    messages: [
      {
        id: "m1",
        kind: "message",
        authorId: "d",
        at: "Hôm qua 16:40",
        text: "Chào anh, căn 0905 tuần này còn giữ giá chào cũ không ạ?",
        status: "seen",
      },
      {
        id: "m2",
        kind: "owner",
        at: "Hôm qua 17:05",
        text: "Vẫn giữ em nhé. Nếu khách chốt trong tháng thì anh bớt thêm chút.",
      },
      {
        id: "m3",
        kind: "note",
        authorId: "g",
        at: "Hôm qua 17:20",
        text: "Chủ này hay đổi giá cuối tháng, khi chốt nhớ xin xác nhận bằng tin nhắn.",
      },
      {
        id: "m4",
        kind: "message",
        authorId: "d",
        at: "Hôm qua 17:26",
        text: "Dạ em ghi nhận. Anh gửi giúp em vài ảnh phòng khách mới nhất ạ.",
        status: "seen",
      },
      { id: "m5", kind: "owner", at: "08:10", text: "Ảnh phòng khách anh chụp sáng nay đây em." },
      { id: "m5b", kind: "owner", at: "08:10", photos: 3 },
      {
        id: "m6",
        kind: "owner",
        at: "08:12",
        text: "Còn 1101 thì anh tạm chưa bán, em giữ giúp.",
      },
    ],
  },
  {
    id: "c4",
    owner: null,
    phone: "0900 000 009",
    units: [],
    assigneeId: null,
    state: "open",
    unread: 1,
    lastAt: "07:55",
    messages: [
      {
        id: "m1",
        kind: "owner",
        at: "07:55",
        text: "Chào sàn, nhà tôi ở S1.02 muốn gửi bán căn hai phòng ngủ, ai phụ trách giúp tôi?",
      },
    ],
  },
  {
    id: "c2",
    owner: "[Tên] B",
    phone: "0900 000 002",
    units: [{ code: "S1.02-0601", building: "S1.02", status: "Đang chào" }],
    assigneeId: "e",
    state: "done",
    unread: 0,
    lastAt: "Hôm qua",
    messages: [
      {
        id: "m1",
        kind: "message",
        authorId: "e",
        at: "Hôm qua 09:30",
        unit: { code: "S1.02-0601", building: "S1.02", area: "69 m²", price: "3,2 tỷ" },
        status: "seen",
      },
      {
        id: "m2",
        kind: "message",
        authorId: "e",
        at: "Hôm qua 09:31",
        text: "Anh xem giúp em thông tin căn trên sàn đã đúng chưa ạ.",
        status: "seen",
      },
      { id: "m3", kind: "owner", at: "Hôm qua 10:02", text: "Đúng rồi em." },
    ],
  },
  {
    id: "c3",
    owner: "[Tên] C",
    phone: "0900 000 003",
    units: [{ code: "S1.03-0601", building: "S1.03", status: label("StatusIncomplete") }],
    assigneeId: "d",
    state: "open",
    unread: 0,
    lastAt: "Thứ Hai",
    messages: [],
  },
];

/** The unit card «Kèm căn» adds: the shareable fields of the unit only (SP-4). */
export function shareableCard(unit: OwnedUnit): SharedUnitCard {
  return { code: unit.code, building: unit.building, area: "72 m²", price: "3,5 tỷ" };
}

/** Units picked on the inventory for «Gửi căn qua Zalo»: only what the customer page may show (SP-4). */
export interface PickedUnit {
  id: string;
  /** The unit number the sender reads in the panel; never in what the recipient gets (SP-4). */
  code: string;
  building: string;
  floorBand: "cao" | "thấp";
  area: string;
  bedrooms: number;
  facing: string;
  price: string;
  photos: number;
}

export const PICKED_UNITS: PickedUnit[] = [
  {
    id: "u1",
    code: "1101",
    building: "S1.01",
    floorBand: "thấp",
    area: "54,2 m²",
    bedrooms: 1,
    facing: "Đông Nam",
    price: "2,71 tỷ",
    photos: 4,
  },
  {
    id: "u2",
    code: "1303",
    building: "S1.01",
    floorBand: "cao",
    area: "78,5 m²",
    bedrooms: 2,
    facing: "Tây Bắc",
    price: "5,03 tỷ",
    photos: 3,
  },
  {
    id: "u3",
    code: "1603",
    building: "S1.01",
    floorBand: "cao",
    area: "75 m²",
    bedrooms: 2,
    facing: "Đông",
    price: "4,28 tỷ",
    photos: 2,
  },
];

export interface Recipient {
  id: string;
  name: string;
  /** Who this person is to the sender: a customer of a member, or a partner broker. */
  relation: string;
  friend: boolean;
}

export const RECIPIENTS: Recipient[] = [
  { id: "k", name: "[Tên] K", relation: "khách của [Tên] D", friend: true },
  { id: "l", name: "[Tên] L", relation: "đối tác", friend: true },
  { id: "m", name: "[Tên] M", relation: "khách mới", friend: false },
];
