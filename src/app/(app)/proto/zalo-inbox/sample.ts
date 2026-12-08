import { label } from "@/modules/company-config";

// Sample conversations of the Zalo inbox prototype. No real person: names are [Tên], numbers 0900 000 0xx
// (.claude/rules/personal-data.md). Unit codes follow the sample inventory of the development machine.

export interface ChatMessage {
  id: string;
  from: "me" | "owner";
  at: string;
  text?: string;
  /** A unit card sent with «Kèm căn»: only the shareable fields (SP-4), built from the redaction rule. */
  unit?: SharedUnitCard;
  status?: "sent" | "seen";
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
  owner: string;
  phone: string;
  units: OwnedUnit[];
  unread: number;
  lastAt: string;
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
    unread: 2,
    lastAt: "08:12",
    messages: [
      {
        id: "m1",
        from: "me",
        at: "Hôm qua 16:40",
        text: "Chào anh, căn 0905 tuần này còn giữ giá chào cũ không ạ?",
        status: "seen",
      },
      {
        id: "m2",
        from: "owner",
        at: "Hôm qua 17:05",
        text: "Vẫn giữ em nhé. Nếu khách chốt trong tháng thì anh bớt thêm chút.",
      },
      {
        id: "m3",
        from: "me",
        at: "Hôm qua 17:06",
        text: "Dạ em ghi nhận. Anh gửi giúp em vài ảnh phòng khách mới nhất ạ.",
        status: "seen",
      },
      { id: "m4", from: "owner", at: "08:10", text: "Ảnh anh gửi sau giờ trưa nhé." },
      { id: "m5", from: "owner", at: "08:12", text: "Còn 1101 thì anh tạm chưa bán, em giữ giúp." },
    ],
  },
  {
    id: "c2",
    owner: "[Tên] B",
    phone: "0900 000 002",
    units: [{ code: "S1.02-0601", building: "S1.02", status: "Đang chào" }],
    unread: 0,
    lastAt: "Hôm qua",
    messages: [
      {
        id: "m1",
        from: "me",
        at: "Hôm qua 09:30",
        unit: { code: "S1.02-0601", building: "S1.02", area: "69 m²", price: "3,2 tỷ" },
        status: "seen",
      },
      {
        id: "m2",
        from: "me",
        at: "Hôm qua 09:31",
        text: "Anh xem giúp em thông tin căn trên sàn đã đúng chưa ạ.",
        status: "seen",
      },
      { id: "m3", from: "owner", at: "Hôm qua 10:02", text: "Đúng rồi em." },
    ],
  },
  {
    id: "c3",
    owner: "[Tên] C",
    phone: "0900 000 003",
    units: [{ code: "S1.03-0601", building: "S1.03", status: label("StatusIncomplete") }],
    unread: 0,
    lastAt: "Thứ Hai",
    messages: [],
  },
];

/** The unit card «Kèm căn» adds: the shareable fields of the unit only (SP-4). */
export function shareableCard(unit: OwnedUnit): SharedUnitCard {
  return { code: unit.code, building: unit.building, area: "72 m²", price: "3,5 tỷ" };
}
