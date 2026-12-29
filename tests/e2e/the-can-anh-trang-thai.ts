// Every state that row ZL-7 adds to the inbox, one for each row of the table the owner approved
// (_acceptance/the-can-va-anh-chu-gui/design.md): how to come to it, and the words that must be read there, written by hand from
// the table and never read from the code. The doors of the card and of the photos are made up here, over those of hop-thu-du-lieu.ts.
import { expect, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import type { SentPhotos } from "../../src/modules/contacts";
import type { CardRefusal, ShownCard } from "../../src/modules/messaging/card-store";
import type { ConversationView, EntryView } from "../../src/modules/messaging/conversation";
import type { PhotoMarks } from "../../src/modules/messaging/on-line";
import { jpeg } from "../fixtures/anh/sinh-anh";
import { pressAnswer } from "./dung-yen";
import { ago, came, doors, said, went, type Said } from "./hop-thu-du-lieu";

type Unit = NonNullable<ConversationView["myUnits"]>[number];
type PhotoEntry = Extract<EntryView, { kind: "in" }>;
type OnLine = NonNullable<PhotoEntry["photo"]>;

export const TALK = "/inbox/c0";
export const CODE = "SA5 12.08";
const CODE_2 = "S2 03.11";
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
export const unit = (n: number, unitCode: string, more: Partial<Unit> = {}): Unit => ({
  listingId: id(n),
  unitCode,
  status: "Active",
  listPrice: 3_250_000_000,
  lastConfirmedAt: ago(1440),
  ...more,
});
const ONE = unit(0, CODE);
const TWO = unit(1, CODE_2, { listPrice: 4_100_000_000 });
export const CARD_LINES = ["Căn hộ 2 phòng ngủ, 68,5 m²", "Toà [Toà A] · Dự án [Dự án]"];
const cardOf = (price: string): ShownCard => ({
  listingId: ONE.listingId,
  code: CODE,
  text: [...CARD_LINES, `Giá ${price}`].join("\n"),
  digest: "a".repeat(64),
});
const CARD = cardOf("3,25 tỷ");

/** How the door of a picture says no, by its status (src/modules/messaging/photos-http.ts). */
const NO_PICTURE = { 410: "gone", 413: "too-large", 415: "not-a-picture", 502: "failed" } as const;
type Why = CardRefusal["refused"];
/** What the doors of this row do. Every answer is typed as the real door's, so that a made-up one cannot drift from it. */
export type Doors = {
  /** A message with a card, or one sent again: it goes, or this is why it does not. */
  send?: { why: Why; card?: ShownCard };
  /** The status a photo is answered with, by «entry/size»; a picture when nothing is said. */
  photos: Record<string, keyof typeof NO_PICTURE | "never">;
  /** Why a photo does not go into the unit, by entry. */
  adding: Record<string, "not-kept" | "photo-too-many">;
};
export type State = {
  /** The row of the table, when the name says more than the row does. */
  row?: string;
  role?: "TeamLead";
  change: (talk: ConversationView, doors: Doors) => void;
  then?: (page: Page) => Promise<unknown>;
  says: (string | RegExp)[];
  /** The names a screen reader reads of the buttons there. */
  names?: (string | RegExp)[];
  hides?: (string | RegExp)[];
};

const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
/** Also while a dialog hides the rest of the page from a screen reader: the box is still drawn under it. */
export const box = (page: Page) =>
  page.getByRole("textbox", { name: "Tin nhắn", includeHidden: true });
export const cardOnBox = (page: Page) => page.locator('[data-slot="card-on-box"]');
export const groups = (page: Page) => page.locator('[data-kind="photos"]');
/** Attaches the unit and gives the card the time it takes to read: until then «Gửi» takes no press. */
export const attach = async (page: Page) => {
  await press(page, "Kèm căn");
  await page.getByRole("menuitem", { name: CODE }).click();
  await expect(cardOnBox(page)).toBeVisible();
  await page.waitForTimeout(OWN_PRESS_MS + 50);
};
const WORDS = "Em gửi chị xem lại thông tin căn ạ";
/** Attaches the card, writes and presses «Gửi»; the words are still there when it did not go. */
const sends = async (page: Page) => {
  await attach(page);
  await box(page).fill(WORDS);
  await press(page, "Gửi");
};
const wordsStay = (page: Page) =>
  expect(box(page), "the words that were being written are gone").toHaveValue(WORDS);

const photo = (seq: number, more: Partial<OnLine> = {}): EntryView => ({
  id: `p${seq}`,
  seq,
  kind: "in",
  body: "photo",
  wroteAt: ago(5),
  photo: { units: [], set: { id: "s", index: seq }, ...more },
});
const IN: PhotoMarks = { units: [{ listingId: ONE.listingId, code: CODE }] };
/** The owner's words, then three photos; `more` changes the photo at that place. */
const three =
  (units: Unit[], more: Partial<Record<1 | 2 | 3, Partial<OnLine>>> = {}): State["change"] =>
  (talk) => {
    talk.myUnits = units;
    talk.entries = [
      came(20, "Em xem ảnh nhà nhé", 6),
      ...([1, 2, 3] as const).map((n) => photo(20 + n, more[n])),
    ];
  };
const and =
  (first: State["change"], more: (doors: Doors) => void): State["change"] =>
  (talk, made) => {
    first(talk, made);
    more(made);
  };
const card =
  (send?: Doors["send"]): State["change"] =>
  (talk, made) => {
    talk.myUnits = [ONE];
    talk.entries = [came(20, "Căn này còn không em", 6)];
    if (send) made.send = send;
  };
/** The last message of the conversation carried a card. */
const wrote =
  (more: Parameters<typeof went>[3], send?: Doors["send"]): State["change"] =>
  (talk, made) => {
    card(send)(talk, made);
    talk.entries = [
      ...talk.entries,
      went(21, `${WORDS}\n\n${CARD.text}`, 2, {
        card: { listingId: ONE.listingId, code: CODE },
        ...more,
      }),
    ];
  };

export const ADD = `Thêm 3 ảnh vào căn ${CODE}`;
const ADD_ANY = "Thêm 3 ảnh vào căn…";
/** Any button that puts photos into a unit; the frame of the product has a «Thêm …» of its own. */
const ANY_ADD = /^Thêm .*ảnh/m;
const LARGE = /^Ảnh 1\/3 chủ nhà gửi lúc \d\d:\d\d/;
export const openLarge = (page: Page) => page.getByRole("button", { name: LARGE }).click();
const ALL_THREE = [1, 2, 3].map((n) => new RegExp(`^Ảnh ${n}/3 chủ nhà gửi lúc \\d\\d:\\d\\d$`));
const REASONS = {
  "not-active": "Không còn đang chào",
  "not-ready": "Chưa đủ điều kiện gửi",
  "not-kept": "Bạn không còn giữ căn này",
  "not-theirs": "Căn không còn là của chủ nhà này",
} as const;
const whys = Object.keys(REASONS) as (keyof typeof REASONS)[];

export const STATES: Record<string, State> = {
  "card-menu": {
    change: (talk) => void (talk.myUnits = [ONE, TWO]),
    then: async (page) => {
      await press(page, "Kèm căn");
      await expect(page.getByRole("menuitem")).toHaveCount(2);
    },
    says: ["Chỉ gửi phần gửi được cho khách", /SA5 12\.08 · 3,25\stỷ/, /S2 03\.11 · 4,1\stỷ/],
  },
  "card-menu-locked": {
    change: (talk) =>
      void (talk.myUnits = [
        ONE,
        unit(1, CODE_2, { status: "Hold", notSendable: "not-active" }),
        unit(2, "S1 21.05", { notSendable: "not-ready" }),
      ]),
    then: async (page) => {
      await press(page, "Kèm căn");
      await expect(page.getByRole("menuitem"), "a unit that cannot go can be picked").toHaveCount(
        1,
      );
    },
    says: [CODE_2, "Không còn đang chào", "S1 21.05", "Chưa đủ điều kiện gửi"],
  },
  "card-ready": {
    change: card(),
    then: attach,
    says: [CODE, "Mã căn không gửi đi", ...CARD_LINES, "Giá 3,25 tỷ"],
    names: ["Bỏ thẻ"],
  },
  "card-changed": {
    change: card({ why: "unit-changed", card: cardOf("3,39 tỷ") }),
    then: async (page) => {
      await sends(page);
      await expect(cardOnBox(page)).toContainText("3,39 tỷ");
      await wordsStay(page);
    },
    says: ["Căn vừa đổi nên tin chưa đi. Xem lại thẻ rồi bấm «Gửi».", "Giá 3,39 tỷ"],
    hides: ["Giá 3,25 tỷ"],
  },
  ...Object.fromEntries(
    whys.map((why): [string, State] => [
      `card-gone-${why}`,
      {
        row: "card-gone",
        change: card({ why: `unit-${why}` }),
        then: async (page) => {
          await sends(page);
          await expect(cardOnBox(page), "the card is still on the box").toHaveCount(0);
          await wordsStay(page);
        },
        says: [`Căn này không gửi được nữa nên tin chưa đi. ${REASONS[why]}.`],
      },
    ]),
  ),
  "card-stopped-changed": {
    row: "card-stopped",
    change: wrote({ delivery: "not-sent", why: "unit-changed" }),
    says: ["Chưa đi: căn vừa đổi."],
  },
  ...Object.fromEntries(
    whys.map((why): [string, State] => [
      `card-stopped-${why}`,
      {
        row: "card-stopped",
        change: wrote({ delivery: "not-sent", why: `unit-${why}` }),
        says: [`Chưa đi: căn không gửi được nữa. ${REASONS[why]}.`],
      },
    ]),
  ),
  "card-resend": {
    change: wrote({ delivery: "unclear" }, { why: "card-moved" }),
    then: async (page) => {
      await box(page).fill(WORDS);
      await pressAnswer(page.getByRole("button", { name: "Gửi lại", exact: true }));
      await expect(page.getByText("Căn đã khác")).toBeVisible();
      await wordsStay(page);
    },
    says: ["Căn đã khác lúc soạn tin này. Kèm lại căn rồi gửi."],
  },
  "card-too-long": {
    change: card(),
    then: async (page) => {
      await attach(page);
      await box(page).fill("a".repeat(1_990));
      await press(page, "Gửi");
    },
    says: ["Chữ và thẻ dài quá 2.000 ký tự. Rút bớt chữ."],
  },
  "card-sent": {
    change: wrote({}),
    says: [WORDS, ...CARD_LINES, "Giá 3,25 tỷ", "[Tên] D", /\d\d:\d\d · Đã chuyển/],
  },
  "photo-loading": {
    change: and(three([ONE]), ({ photos }) => {
      for (const n of [21, 22, 23]) photos[`p${n}/small`] = "never";
    }),
    then: (page) => expect(groups(page).locator('[data-slot="skeleton"]')).toHaveCount(3),
    says: [ADD],
    names: ALL_THREE,
  },
  photos: { change: three([ONE]), says: [ADD], names: ALL_THREE },
  "photos-units": { row: "photos", change: three([ONE, TWO]), says: [ADD_ANY], names: ALL_THREE },
  "photo-large": {
    change: three([ONE]),
    then: async (page) => {
      await openLarge(page);
      await expect(page.getByRole("dialog").locator("img")).toBeVisible();
    },
    says: [
      /Ảnh 1\/3 chủ nhà gửi lúc \d\d:\d\d/,
      "Ảnh trước",
      "Ảnh sau",
      `Thêm ảnh này vào căn ${CODE}`,
    ],
  },
  "photos-pick": {
    change: three([ONE, TWO]),
    then: async (page) => {
      await press(page, ADD_ANY);
      await expect(page.getByRole("menuitem")).toHaveCount(2);
    },
    says: [/SA5 12\.08 · 3,25\stỷ/, /S2 03\.11 · 4,1\stỷ/],
  },
  "photos-adding": {
    change: and(three([ONE]), ({ photos }) => void (photos["p22/large"] = "never")),
    then: (page) => press(page, ADD),
    says: ["Đang thêm 2/3…"],
    hides: [ADD],
  },
  "photos-added": {
    change: three([ONE], { 1: IN, 2: IN, 3: IN }),
    then: (page) => expect(groups(page).locator('[data-slot="photo-in"]')).toHaveCount(3),
    says: [`Đã vào ảnh của căn ${CODE}`],
    hides: [ANY_ADD],
  },
  "photos-just-added": {
    row: "photos-added",
    change: three([ONE]),
    then: (page) => press(page, ADD),
    says: [`Đã thêm 3 ảnh vào ảnh Nội bộ của căn ${CODE}.`, `Đã vào ảnh của căn ${CODE}`],
    hides: [ANY_ADD],
  },
  "photos-some": {
    change: three([ONE], { 1: IN, 3: IN }),
    then: (page) => expect(groups(page).locator('[data-slot="photo-in"]')).toHaveCount(2),
    says: [`2/3 ảnh đã vào căn ${CODE}`],
    hides: [ANY_ADD],
  },
  "photos-view-only": {
    role: "TeamLead",
    change: three([]),
    says: ["Em xem ảnh nhà nhé"],
    names: ALL_THREE,
    hides: [ANY_ADD, "Kèm căn"],
  },
  "photos-view-only-large": {
    row: "photos-view-only",
    role: "TeamLead",
    change: three([]),
    then: async (page) => {
      await openLarge(page);
      await expect(page.getByRole("dialog").locator("img")).toBeVisible();
    },
    says: ["Ảnh trước", "Ảnh sau"],
    hides: [ANY_ADD, "Kèm căn"],
  },
  "photos-other-unit": {
    change: three([ONE], {
      1: { elsewhere: true },
      2: { elsewhere: true },
      3: { elsewhere: true },
    }),
    then: (page) => expect(groups(page).getByRole("link")).toHaveCount(0),
    says: ["Đã vào ảnh của một căn khác"],
    hides: [ANY_ADD],
  },
  "photos-not-mine": {
    change: and(three([ONE]), ({ adding }) => void (adding["p21"] = "not-kept")),
    then: (page) => press(page, ADD),
    says: ["Bạn không còn giữ căn này nên ảnh chưa vào."],
  },
  "photos-partly": {
    change: and(three([ONE]), ({ photos }) => void (photos["p22/large"] = 502)),
    then: async (page) => {
      await press(page, ADD);
      await expect(
        groups(page).locator("ul > li").nth(1),
        "state sentence differs: photos-partly: in the place of the photo",
      ).toHaveText("Chưa tải được ảnh.");
    },
    says: ["Đã vào 2/3 ảnh.", "Chưa tải được ảnh.", "Thử lại"],
  },
  "photo-gone": {
    change: three([ONE], { 2: { gone: true } }),
    says: ["Zalo không còn giữ ảnh này. Nhờ chủ nhà gửi lại."],
  },
  "photo-failed": {
    change: and(three([ONE]), ({ photos }) => void (photos["p22/small"] = 502)),
    says: ["Chưa tải được ảnh.", "Thử lại"],
  },
  "photo-bad": {
    change: and(three([ONE]), ({ photos }) => void (photos["p22/small"] = 415)),
    says: ["Ảnh này không đọc được. Nhờ chủ nhà gửi lại."],
  },
  "photo-too-large": {
    change: and(three([ONE]), ({ photos }) => void (photos["p21/large"] = 413)),
    then: openLarge,
    says: ["Ảnh lớn hơn 20 MB. Nhờ chủ nhà gửi bản nhỏ hơn."],
  },
  "photos-full": {
    change: and(three([ONE]), ({ adding }) => void (adding["p21"] = "photo-too-many")),
    then: (page) => press(page, ADD),
    says: ["Ảnh Nội bộ của căn này đã đủ 20. Gỡ bớt ở hồ sơ căn rồi thêm lại."],
  },
  "photo-old": {
    change: (talk) => {
      talk.myUnits = [ONE];
      talk.entries = [{ id: "p21", seq: 21, kind: "in", body: "photo", wroteAt: ago(5) }];
    },
    says: ["Mở Zalo của sàn trên điện thoại để xem."],
    hides: [ANY_ADD],
  },
};

/** Three photos, one of which cannot be read as they go into the unit, and under them a message that did not go. */
export const LOST_UNDER_PHOTOS: Pick<State, "change"> = {
  change: (talk, made) => {
    three([ONE])(talk, made);
    made.photos["p22/large"] = 502;
    talk.entries.push(went(24, "Dạ em cảm ơn chị", 1, { delivery: "not-sent", why: "offline" }));
  },
};
const JPEG = Buffer.from(jpeg(320, 240));
/** Opens the doors of a state; what was pressed is kept in the returned list. */
export async function openDoors(page: Page, state: Pick<State, "change">) {
  const made: Doors = { photos: {}, adding: {} };
  const all: Said = said(({ talks }) => state.change(talks["c0"]!, made));
  const got = await doors(page, all);
  const talk = all.talks["c0"]!;
  // The last one named is asked first; what it does not know goes on to the doors of the inbox.
  await page.route("**/api/v1/messaging/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/v1/messaging", "");
    const refused = (why: Why | Doors["adding"][string], more: { card?: ShownCard } = {}) =>
      route.fulfill({ status: 409, json: { error: "conflict", why, ...more } });
    if (/^\/conversations\/t0\/cards\//.test(path)) return route.fulfill({ json: CARD });
    const [, entry, size] = /^\/photos\/(\w+)\/(small|large|listings)$/.exec(path) ?? [];
    if (entry && size === "listings") {
      got.push({ path, body: null });
      const why = made.adding[entry];
      if (why) return refused(why);
      const line = talk.entries.find((one) => one.id === entry) as PhotoEntry;
      line.photo = { ...line.photo!, ...IN };
      return route.fulfill({ json: IN });
    }
    if (entry) {
      const end = made.photos[`${entry}/${size}`];
      if (end === "never") return;
      if (end) return route.fulfill({ status: end, json: { error: NO_PICTURE[end] } });
      return route.fulfill({ contentType: "image/jpeg", body: JPEG });
    }
    if (made.send && path === "/conversations/t0/messages") {
      const { why, card: now } = made.send;
      return refused(why, now && { card: now });
    }
    return route.fallback();
  });
  return got;
}

/** The word of the button that erases, and of the item that opens its box. */
export const ERASE = "Xoá tên và số";
/** The box that erases a person, on the Contacts screen of a team lead, by what its door says of their photos. */
export type EraseState = Pick<State, "says" | "names" | "hides"> & {
  /** null: the door breaks. */
  photos: SentPhotos | null;
  /** Buttons that must not be there. */
  lacks?: string[];
};
const ERASE_BOX = "Xoá tên và số theo yêu cầu?";
const WITH_PHOTOS = "Ảnh người này gửi qua Zalo";
const FAILED = "Chưa đọc được ảnh người này gửi.";
export const ERASE_STATES: Record<string, EraseState> = {
  "contacts-erase-photos": {
    photos: {
      internal: 2,
      kept: [
        {
          photoId: id(5),
          unitCode: CODE,
          href: `/inventory?record=${id(0)}&photo=${id(5)}`,
          thumb: `/api/v1/listing-photos/${id(5)}/thumb`,
        },
      ],
    },
    says: [
      ERASE_BOX,
      WITH_PHOTOS,
      "2 ảnh Nội bộ: xoá hẳn.",
      "1 ảnh Gửi được: giữ lại, vì căn đang dùng.",
      `Mở ảnh ở căn ${CODE}`,
    ],
    names: [ERASE, "Thôi"],
  },
  "contacts-erase-no-photos": {
    photos: { internal: 0, kept: [] },
    says: [ERASE_BOX],
    names: [ERASE, "Thôi"],
    hides: [WITH_PHOTOS, "Nội bộ:", "Gửi được:", FAILED],
  },
  "contacts-erase-photos-failed": {
    photos: null,
    says: [ERASE_BOX, FAILED],
    names: ["Thử lại", "Thôi"],
    hides: [WITH_PHOTOS],
    lacks: [ERASE],
  },
};

export const eraseBox = (page: Page) => page.getByRole("dialog");
/** A list longer than its part shows at once. */
export const MANY_PHOTOS: SentPhotos = {
  internal: 12,
  kept: Array.from({ length: 9 }, (_, n) => ({
    photoId: id(20 + n),
    unitCode: CODE,
    href: `/inventory?record=${id(0)}&photo=${id(20 + n)}`,
    thumb: `/api/v1/listing-photos/${id(20 + n)}/thumb`,
  })),
};
/**
 * Answers the door of the photos as this state says, once `comes` is there, and opens the box for the first contact of the list in
 * front.
 */
export async function openErase(
  page: Page,
  { photos }: Pick<EraseState, "photos">,
  comes?: Promise<void>,
): Promise<void> {
  await page.route("**/api/v1/messaging/contacts/*/photos", async (route) => {
    await comes;
    await (photos
      ? route.fulfill({ json: photos })
      : route.fulfill({ status: 500, json: { error: "internal" } }));
  });
  await page.route("**/api/v1/listing-photos/**", (route) =>
    route.fulfill({ contentType: "image/jpeg", body: JPEG }),
  );
  await page
    .getByRole("button", { name: /^Việc với / })
    .first()
    .click();
  await page.getByRole("menuitem", { name: ERASE }).click();
  await expect(eraseBox(page)).toBeVisible();
}
