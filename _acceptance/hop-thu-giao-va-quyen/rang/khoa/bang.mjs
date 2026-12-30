// The table: every combination of the seven things a lock depends on, each played as a story, with the answer written
// here from the sentences of AC-7 and AC-12 and never from `luat.mjs`.
import { root } from "./luat.mjs";
import { connected, convOf, start, step } from "./viec.mjs";

export const DIMENSIONS = {
  merged: ["never", "with a double", "with their contact"],
  source: ["own, before Zalo", "own", "carried over", "after the merge"],
  wrote: ["before the number", "before the lookup", "after the lookup"],
  other: ["nobody", "someone", "someone, former account"],
  shown: ["not looked up", "them", "someone else", "nobody"],
  account: ["first", "changed after the merge", "changed before the merge"],
  spare: ["no other sure number", "another sure number"],
  call: ["none", "stands", "number edited", "merged again", "old message", "someone else confirmed"],
};

const every = (dims) =>
  Object.entries(dims).reduce((rows, [name, values]) => rows.flatMap((r) => values.map((x) => ({ ...r, [name]: x }))), [{}]);

const isPossible = (r) =>
  !(r.merged === "never" && ["carried over", "after the merge"].includes(r.source)) &&
  !(r.merged === "never" && r.account === "changed before the merge") &&
  !(r.source === "own, before Zalo" && r.wrote === "before the number") &&
  !(r.account === "first" && r.other === "someone, former account") &&
  // On a later account the first hour is not known, so writing before the number is what the rule assumes anyway.
  !(r.account !== "first" && r.wrote === "before the number");
export const CELLS = every(DIMENSIONS).filter(isPossible);

/** Plays one cell. Null when a call it asks for is refused: the cell then only says that the call cannot happen. */
export const play = (r) => {
  const zalo = { n: { them: "X", "someone else": "Z" }[r.shown] ?? null, x: "X", y: "Y" };
  const did = (s, ...one) => {
    const after = step(s, one);
    if (!after) throw new Error(`${one.join(" ")}: ${JSON.stringify(r)}`);
    return after;
  };
  let s = start(zalo);
  const changed = r.account !== "first";
  const meet = (now) => did(did(did(now, "look", "A", "y"), "write", "Y"), "takeOff", "A", "y");
  const change = (now) => {
    const there = did(now, "changeAccount", 2);
    return r.other === "someone" ? meet(there) : there;
  };
  const writes = (now) => (convOf(now, "X")?.startedAt != null ? now : did(now, "write", "X"));
  s = did(s, "type", "A", "q");
  s = did(s, "unit", "A");
  // On a later account a number is sure only when it is older than the first connection.
  if (changed && r.spare === "another sure number") s = did(s, "type", "A", "s");
  if (r.other !== "nobody") s = did(s, "type", "A", "y");
  if (r.source === "own, before Zalo") s = did(s, "type", "A", "n");
  s = connected(s);
  s = did(s, "takeOff", "A", "q");
  if (!changed && r.spare === "another sure number") s = did(s, "type", "A", "s");
  if (r.other === "someone, former account" || (r.other === "someone" && !changed)) s = meet(s);
  if (changed || r.wrote === "before the number") s = writes(s);
  if (r.source === "own") s = did(s, "type", "A", "n");
  if (r.merged !== "never") {
    s = did(s, "type", "B", r.merged === "with a double" ? "b" : "x");
    if (r.source === "carried over") s = did(s, "type", "B", "n");
    if (!changed && r.wrote === "before the lookup" && r.source !== "after the merge") s = writes(s);
    if (r.merged === "with their contact") s = did(s, "look", "B", "x");
    if (r.account === "changed before the merge") s = change(s);
    s = did(s, "merge", "B", "A");
  }
  if (changed && r.account !== "changed before the merge") s = change(s);
  if (r.source === "after the merge") s = did(s, "type", "A", "n");
  if (r.spare === "another sure number") s = did(s, "look", "A", "s");
  const claims = (now) => (convOf(now, "X").contact === null ? (step(now, ["save", "X", "S", "n"]) ?? now) : now);
  if (r.wrote !== "after the lookup") s = claims(writes(s));
  if (r.shown !== "not looked up") s = did(s, "look", "A", "n");
  s = claims(writes(s));
  if (r.call === "none") return s;
  if (r.call === "someone else confirmed") {
    if (r.other !== "someone" || r.spare !== "another sure number") return null;
    s = did(did(s, "zalo", "s", "Y"), "look", "A", "s");
    return step(s, ["call", "Y"]);
  }
  const before = s;
  s = step(s, ["call", "X"]);
  if (!s || r.call === "stands") return s;
  const value = s.numbers.find((n) => n.id === s.calls.at(-1).number).value;
  if (r.call === "old message") return step(s, ["oldMessage", "X"]);
  if (r.call === "merged again") return did(did(s, "type", "D", "d"), "merge", "D", "A");
  s = did(s, "edit", "A", value, "e");
  s = did(s, "look", "A", "e");
  const again = value === "n" ? s : (step(s, ["look", "A", "n"]) ?? s);
  return before && again;
};

/** What the contract answers. Each line that opens names its sentence; everything that is not named is locked. */
export const expected = (r) => {
  if (r.call === "stands") return "call"; // AC-12: «Có số chắc và bấm xong thì … gửi được»
  if (r.call === "someone else confirmed") return null; // AC-12: «cuộc của người cũ đọc được mà khoá gửi»
  // E13: «tin cũ bù về mà vẫn sau giờ của số đã gọi: còn mở»
  if (r.call === "old message" && (r.account !== "first" || r.source === "own, before Zalo")) return "call";
  if (r.call === "old message") return null; // AC-12: «tin cũ … thì khoá lại, lần xác nhận cũ không còn tính»
  const lapsed = r.call !== "none";
  if (lapsed && r.other === "someone") return null; // AC-7: «chỉ cuộc của người ấy còn gửi được, trừ khi có lần xác nhận»
  if (r.call === "number edited" && !(r.shown === "them" && r.spare === "another sure number")) return null; // the number is gone, or it never showed them
  if (r.shown !== "them") return null; // AC-7: «Chừng nào một lần «Tìm trên Zalo» chưa ra đúng X …»
  const wrote = r.wrote !== "after the lookup";
  if (r.source === "carried over") return null; // AC-7: «số mang từ bên kia sang không tính»
  if (r.source === "after the merge")
    // AC-7: «chỉ mở khoá khi tìm ra một người khác X, và chỉ mở cho người ấy»; written before, or another account: locked
    return !wrote && r.merged === "with a double" && r.account === "first" ? "lookup" : null;
  if (wrote && r.other === "someone") return null; // AC-7: «người ấy đã nhắn từ trước … cuộc của họ vẫn khoá»
  return "lookup"; // AC-7: «Ra đúng X, và A chưa gắn người Zalo nào khác» · «một số của chính bên ấy, có từ trước khi gộp, tìm ra đúng X»
};

/** May the team lead call? AC-12: a sure number, nothing left to look up, no sure number that shows someone else. */
export const mayCall = (r) => {
  if (r.call !== "none" || expected(r)) return false;
  // Typed after a merge with their own contact, nobody can tell whose number it is: not sure, as for one of unknown side.
  const isOwn = r.source === "own" || (r.source === "after the merge" && r.merged === "with a double");
  const isSureN = r.source === "own, before Zalo" || (r.account === "first" && r.wrote !== "before the number" && isOwn);
  // On the first account someone found at their own contact came along with the merge; elsewhere they are a stranger who claims.
  const cameAlong = r.merged === "with their contact" && r.account === "first";
  const isLeft = r.shown === "not looked up" && !(r.source === "carried over" && cameAlong);
  if (isLeft || (isSureN && r.shown === "someone else")) return false;
  return isSureN || r.spare === "another sure number";
};
export const judged = (s) => convOf(s, "X");
export const ownerOf = (s) => root(s, "A");
