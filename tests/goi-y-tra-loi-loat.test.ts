// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-1, AC-2, AC-3): which lines of a conversation are one answer of the owner.
import { describe, expect, it } from "vitest";

import { burstOf, isCourtesy, type Line, wordsOf } from "@/modules/messaging/reply/burst";

const NOW = new Date("2026-12-25T03:00:00Z");
const ago = (seconds: number) => new Date(NOW.getTime() - seconds * 1000);
const HOUR = 3600;

let seq = 0;
const line = (kind: "in" | "out", text: string | null, secondsAgo = 60, more?: Partial<Line>) => ({
  seq: (seq += 1),
  kind,
  body: "text" as const,
  text,
  cut: false,
  wroteAt: ago(secondsAgo),
  arrivedAt: ago(secondsAgo),
  ...more,
});
const owner = (text: string, secondsAgo?: number, more?: Partial<Line>): Line =>
  line("in", text, secondsAgo, more);
const firm = (text: string, secondsAgo?: number): Line => line("out", text, secondsAgo);
const said = (lines: Line[], recordedTo: number | null = null) => {
  const b = burstOf(lines, NOW, recordedTo);
  return "none" in b ? b : wordsOf(b).said;
};

describe("one answer of the owner", () => {
  it("runs from the company's last words to the owner's last line", () => {
    const lines = [
      owner("cũ"),
      firm("Dạ em chào chị"),
      firm("Căn mình còn bán giá 4,2 tỷ không ạ?"),
      owner("còn em"),
      owner("giá vẫn vậy"),
    ];
    const b = burstOf(lines, NOW, null);
    expect(b).toMatchObject({ from: lines[3]!.seq, to: lines[4]!.seq });
    if ("none" in b) throw new Error("no answer found");
    expect(wordsOf(b)).toEqual({
      asked: "Căn mình còn bán giá 4,2 tỷ không ạ?",
      above: ["cũ", "Dạ em chào chị", "Căn mình còn bán giá 4,2 tỷ không ạ?"],
      before: ["Dạ em chào chị", "Căn mình còn bán giá 4,2 tỷ không ạ?"],
      said: ["còn em", "giá vẫn vậy"],
      wroteAt: ago(60),
    });
    expect(burstOf([...lines].reverse(), NOW, null)).toEqual(b);
  });

  it("knows what stood above it, on either side and recorded already, and all the company wrote in between", () => {
    const old = owner("số tài khoản của chị");
    const b = burstOf([old, owner("1")], NOW, old.seq);
    if ("none" in b) throw new Error("no answer found");
    expect(wordsOf(b)).toMatchObject({ above: ["số tài khoản của chị"], said: ["1"] });
    const many = Array.from({ length: 30 }, (_, i) => firm(`tin ${i}`));
    const long = burstOf([owner("cũ"), ...many, owner("còn em")], NOW, null);
    if ("none" in long) throw new Error("no answer found");
    expect(wordsOf(long).above).toEqual(many.map((l) => l.text));
  });

  it("looks twenty lines up for what a number is, past the words between", () => {
    const old = Array.from({ length: 30 }, (_, i) => (i % 2 ? firm : owner)(`tin ${i}`));
    const b = burstOf([...old, owner("còn em")], NOW, null);
    if ("none" in b) throw new Error("no answer found");
    expect(wordsOf(b).above).toEqual(old.slice(-20).map((l) => l.text));
  });

  it("finds an answer nobody asked for, and none where the owner said nothing", () => {
    expect(said([owner("chị giảm còn 4 tỷ nhé")])).toEqual(["chị giảm còn 4 tỷ nhé"]);
    expect(said([firm("Dạ còn không ạ?")])).toEqual({ none: "nothing" });
    expect(said([])).toEqual({ none: "nothing" });
  });

  it("stays when the company thanks and the owner is polite back", () => {
    const answer = [firm("Còn bán không ạ?"), owner("còn em, giá cũ")];
    expect(said([...answer, firm("dạ em cảm ơn")])).toEqual(["còn em, giá cũ"]);
    expect(said([...answer, firm("dạ em cảm ơn"), owner("ok em")])).toEqual(["còn em, giá cũ"]);
    expect(said([...answer, owner("cảm ơn em nhé 😊")])).toEqual(["còn em, giá cũ"]);
    const sticker = line("in", null, 30, { body: "sticker" });
    expect(said([...answer, firm("dạ"), sticker])).toEqual(["còn em, giá cũ"]);
  });

  it("gives way to a new answer", () => {
    const answer = [firm("Còn bán không ạ?"), owner("còn em, giá cũ"), firm("dạ em cảm ơn")];
    expect(said([...answer, owner("để anh nghĩ lại")])).toEqual(["để anh nghĩ lại"]);
    const offer = firm("vậy 4 tỷ nhé?");
    const b = burstOf([...answer, offer, owner("ok em")], NOW, null);
    expect(b).toMatchObject({ asked: offer, from: offer.seq + 1 });
  });

  it("still sees the price the company offered after it has said thanks", () => {
    const lines = [firm("4 tỷ được không chị"), firm("em cảm ơn"), owner("ok em"), firm("dạ")];
    const b = burstOf(lines, NOW, null);
    if ("none" in b) throw new Error("no answer found");
    expect(wordsOf(b).before).toContain("4 tỷ được không chị");
  });

  it("starts behind a recording only when the owner adds something", () => {
    const first = [firm("Còn bán không ạ?"), owner("còn em, giá cũ")];
    const recordedTo = first[1]!.seq;
    expect(said(first, recordedTo)).toEqual(["còn em, giá cũ"]);
    expect(said([...first, owner("ok em")], recordedTo)).toEqual(["còn em, giá cũ"]);
    expect(said([...first, owner("thôi bớt còn 4 tỷ")], recordedTo)).toEqual(["thôi bớt còn 4 tỷ"]);
  });

  it("does not join words of another day, and takes the age from the first line", () => {
    const old = owner("để 4 tỷ nhé em", 10 * 24 * HOUR);
    expect(said([old, owner("alo em ơi")])).toEqual(["alo em ơi"]);
    const two = [owner("để 4 tỷ nhé em", 20 * HOUR), owner("alo em ơi")];
    const b = burstOf(two, NOW, null);
    expect("none" in b ? b : b.wroteAt).toEqual(ago(20 * HOUR));
    const long = [80, 60, 40, 20].map((h) => owner("để 4 tỷ nhé", h * HOUR));
    expect(said(long)).toEqual({ none: "too-old" });
  });

  it("takes «ok em» for an answer to a price said in words or to a plea", () => {
    const before = [firm("Còn bán không ạ?"), owner("giữ giá nhé")];
    for (const ask of ["Khách trả bốn tỷ, chị bán giúp em nha", "chị giảm chút được không"])
      expect(said([...before, firm(ask), owner("ok em")]), ask).toEqual(["ok em"]);
  });

  it.each(["Dạ được ạ, em cảm ơn chị", "Dạ không sao ạ", "Dạ em ghi nhận ạ"])(
    "keeps the answer above a line that asks nothing: «%s»",
    (reply) => {
      expect(said([owner("giữ giá nhé"), firm(reply), owner("ok em")])).toEqual(["giữ giá nhé"]);
    },
  );

  it("takes a photo of the company for a question", () => {
    const lines = [owner("giữ giá nhé"), line("out", null, 60, { body: "photo" }), owner("ok em")];
    expect(said(lines)).toEqual(["ok em"]);
  });

  it("waits until the owner has been quiet for twenty seconds, counted from arrival", () => {
    const five = [14, 11, 8, 5, 2].map((s) => owner(`tin ${s}`, s));
    expect(said(five)).toEqual({ none: "wait", ms: 18_000 });
    const later = new Date(NOW.getTime() + 18_000);
    const b = burstOf(five, later, null);
    expect("none" in b ? b : b.said).toHaveLength(5);
    expect(said([owner("còn em", 19)])).toEqual({ none: "wait", ms: 1000 });
    expect(said([owner("còn em", 21)])).toEqual(["còn em"]);
    expect(said([owner("còn em", HOUR, { arrivedAt: ago(5) })])).toEqual({
      none: "wait",
      ms: 15_000,
    });
  });

  it("does not read an answer older than three days, counted from when it was written", () => {
    expect(said([owner("còn em", 71 * HOUR)])).toEqual(["còn em"]);
    const old = owner("còn em", 73 * HOUR, { arrivedAt: ago(60) });
    expect(said([old]), "stale message suggested").toEqual({ none: "too-old" });
  });

  it("does not read an answer that is not all words", () => {
    const words = owner("giá này nhé em");
    for (const body of ["photo", "file", "voice", "other", "unreadable"] as const)
      expect(said([line("in", null, 60, { body }), words]), body).toEqual({ none: "not-words" });
    expect(said([owner("4 tỷ 1, nếu", 60, { cut: true })])).toEqual({ none: "not-words" });
    const asked = firm("Còn bán không ạ?");
    expect(said([asked, line("in", null, 60, { body: "sticker" })])).toEqual({ none: "not-words" });
  });

  // A telephone sends a photo and the words with it as two messages, in either order. The order is the one they came in.
  it("does not read words that a photo, a file or a voice came before or after", () => {
    for (const body of ["photo", "file", "voice", "other", "unreadable"] as const) {
      const before = [line("in", null, 90, { body }), owner("giá này nhé em")];
      expect(said(before), `${body}, then words`).toEqual({ none: "not-words" });
      const after = [owner("giá này nhé em", 90), line("in", null, 60, { body })];
      expect(said(after), `words, then ${body}`).toEqual({ none: "not-words" });
    }
    const polite = [owner("giá này nhé em", 90), line("in", null, 60, { body: "sticker" })];
    expect(said(polite), "a sticker is polite").toEqual(["giá này nhé em"]);
  });
});

describe("courtesy", () => {
  it.each(["ok em", "Dạ", "cảm ơn em nhé", "cam on em", "vâng ạ", "🙏😊", "Ok"])("is «%s»", (t) => {
    expect(isCourtesy(owner(t))).toBe(true);
    expect(isCourtesy(owner(t.normalize("NFD")))).toBe(true);
  });
  it("is no line Zalo cut", () => {
    expect(isCourtesy(owner("ok em", 60, { cut: true }))).toBe(false);
  });

  it.each([
    "👎",
    "❌🚫",
    "đã bán",
    "da ban",
    "ok 4 tỷ",
    "ok em?",
    "ừ giảm đi",
    "em nhé",
    "thôi em",
    "không em",
  ])("is not «%s»", (t) => expect(isCourtesy(owner(t))).toBe(false));
});
