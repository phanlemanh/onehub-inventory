// The sentences of E7 and E13 that say who may be sent a message, one story each. `answer`: the ground, or the reason it
// is locked. `call`: the number the dialog may show. `reminder`: the sentence about a number typed after they wrote.
import { connected, start, story } from "./viec.mjs";

// A owns a unit and had `q` before Zalo was connected; `p` answers for X, `y` for Y, `q` and `r` for nobody.
const world = (zalo = {}) => connected(story(start({ p: "X", y: "Y", z: "Z", ...zalo }), ["type", "A", "q"], ["unit", "A"]));
const X = ["write", "X"];
const findsA = ["look", "A", "p"];
const theirs = [X, ["save", "X", "B", "p"]];
const proven = [...theirs, ["look", "B", "p"]];
const intoA = ["merge", "B", "A"];
const intoB = ["merge", "A", "B"];
const LOCKED_LATE = "merged-late";
/** On the new account A stands beside the impostor Y before the owner O has written there. */
const impostorFirst = [["changeAccount", 2], ["type", "A", "y"], ["write", "Y"], ["look", "A", "y"], ["write", "O"]];

export const CASES = [
  // E7: a claim
  ["a stranger is answered", world(), [X], { answer: "stranger" }],
  ["a number nobody had, saved", world(), theirs, { answer: "stranger" }],
  ["the saved number becomes an owner's", world(), [...theirs, ["unit", "B"]], { answer: "claimed-owner" }],
  ["and shows them", world(), [...theirs, ["unit", "B"], ["look", "B", "p"]], { answer: "lookup", reminder: true }],
  ["and shows someone else", world({ p: "Z" }), [...theirs, ["unit", "B"], ["look", "B", "p"]], { answer: "claimed-other-person" }],
  ["and shows nobody", world({ p: null }), [...theirs, ["unit", "B"], ["look", "B", "p"]], { answer: "claimed-owner", call: null }],
  ["a number nobody owns shows someone else", world({ p: "Z" }), [...theirs, ["look", "B", "p"]], { answer: "stranger" }],
  ["the number stands at two contacts", world(), [["type", "D", "p"], ["type", "B", "p"], X, ["save", "X", "S", "p"]], { answer: "claimed-two", call: null }],
  ["the two contacts are merged and neither was ever an owner", world(), [["type", "D", "p"], ["type", "B", "p"], X, ["save", "X", "S", "p"], ["merge", "D", "B"]], { answer: "stranger" }],
  ["found before the lookups were kept, never merged", { ...story(world(), ["type", "A", "p"], X), convs: [{ id: "X1", person: "X", account: 1, contact: "A", saved: null, claim: null, startedAt: 12, changedAt: null, leftMergeAt: null, before: null }], found: [{ number: "n2", conv: "X1", account: 1, firstAt: -Infinity, lastAt: -Infinity }] }, [], { answer: "lookup", reminder: false }],
  ["an owner's number showed them, then the claim is corrected to nobody's number", world({ q: "O" }), [["look", "A", "q"], X, ["type", "A", "p"], findsA, ["claim", "X", "k"]], { answer: "claimed-other-person" }],
  ["the claim is corrected to nobody's number", world(), [["type", "A", "p"], X, ["save", "X", "S", "p"], ["claim", "X", "k"]], { answer: "stranger" }],
  ["the contact they were saved as goes into the owner", world(), [...theirs, intoA], { answer: "claimed-owner" }],
  // E7: an owner with someone else
  ["the owner's number changed and shows a stranger who wrote before", world(), [["type", "A", "y"], ["look", "A", "y"], X, ["edit", "A", "y", "p"], findsA], { answer: "claimed-other-person", call: null }],
  ["the same for someone who never wrote", world(), [["type", "A", "y"], ["look", "A", "y"], ["edit", "A", "y", "p"], findsA, X], { answer: "lookup" }],
  ["the other person stands on the former account only", world(), [["type", "A", "y"], ["look", "A", "y"], ["changeAccount", 2], X, ["type", "A", "p"], findsA], { answer: "lookup", reminder: true }],
  // E7: only the number changed, never merged
  ["the same person behind a new number", world({ y: "X" }), [["type", "A", "p"], findsA, X, ["edit", "A", "p", "y"], ["look", "A", "y"]], { answer: "lookup", reminder: true }],
  ["before that lookup", world({ y: "X" }), [["type", "A", "p"], findsA, X, ["edit", "A", "p", "y"]], { answer: "number-changed", call: null }],
  ["another number of the owner is taken off: looked up again first", world(), [["type", "A", "p"], findsA, X, ["takeOff", "A", "q"]], { answer: "number-changed", call: null }],
  ["a number older than their first message", world(), [["type", "A", "p"], X, findsA], { answer: "lookup", reminder: false }],
  // E7: merged with the contact of X
  ["proven at their own contact, then merged", world(), [...proven, intoA], { answer: "merged" }],
  ["the same with their contact kept", world(), [...proven, intoB], { answer: "merged" }],
  ["the number carried over shows them again", world(), [...proven, intoA, findsA, ["look", "A", "q"]], { answer: "merged-nobody" }],
  ["the owner's number from before the merge shows them", world({ q: "X" }), [...proven, intoA, ["look", "A", "q"]], { answer: "lookup", reminder: false }],
  ["the same with their contact kept", world({ q: "X" }), [...proven, intoB, ["look", "B", "q"]], { answer: "lookup" }],
  ["both own a unit and both numbers had shown them", world({ q: "X" }), [...proven, ["unit", "B"], ["look", "A", "q"], intoA], { answer: "lookup" }],
  ["only X owns a unit", world(), [...proven, ["unit", "B"], ["unitOff", "A"], intoA], { answer: "lookup" }],
  ["a number added after the merge shows them", world({ k: "X" }), [...proven, intoA, ["type", "A", "k"], ["look", "A", "k"], ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["the own number is edited into theirs", world(), [...proven, intoA, ["edit", "A", "q", "p"], findsA], { answer: "merged-no-number", call: null }],
  ["the own number is edited into another one of theirs", world({ k: "X" }), [...proven, intoA, ["edit", "A", "q", "k"], ["look", "A", "k"]], { answer: LOCKED_LATE, call: null }],
  ["the carried number is taken off and typed again", world(), [...proven, intoA, ["edit", "A", "p", "p"], findsA, ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["the same, and they never wrote until then", world(), [["type", "B", "p"], intoA, ["edit", "A", "p", "p"], findsA, X, ["look", "A", "q"]], { answer: LOCKED_LATE, call: "q" }],
  ["the number that proved them is gone, the carried one shows them", world({ q: "X" }), [...proven, intoA, ["look", "A", "q"], ["takeOff", "A", "q"], findsA], { answer: "merged-no-number", call: null }],
  ["the same, they never wrote, and a new number shows someone else", world(), [["type", "B", "p"], intoA, findsA, ["takeOff", "A", "p"], ["type", "A", "z"], ["look", "A", "z"], ["write", "Z"]], { answer: "lookup", who: "Z" }],
  ["a number added after the merge shows someone new", world(), [...proven, intoA, ["type", "A", "z"], ["look", "A", "z"], ["write", "Z"]], { answer: "lookup", who: "Z" }],
  ["and X stays locked", world(), [...proven, intoA, ["type", "A", "z"], ["look", "A", "z"], ["write", "Z"]], { answer: "merged" }],
  ["the owner has no number of their own", world(), [...proven, ["takeOff", "A", "q"], intoA], { answer: "merged-no-number", call: null }],
  ["the owner's last unit is taken off", world(), [...proven, intoA, findsA, ["unitOff", "A"]], { answer: "merged" }],
  ["a unit is recorded later without saying by which number", world(), [...proven, ["unitOff", "A"], intoA, ["unit", "A"]], { answer: "merged" }],
  // E7: merged while X was only saved, or not even that
  ["saved, not proven, merged, found", world(), [...theirs, intoA, findsA, ["look", "A", "q"]], { answer: "merged-nobody" }],
  ["the same with their contact kept", world(), [...theirs, intoB, ["look", "B", "p"], ["look", "B", "q"]], { answer: "merged-nobody" }],
  ["never saved, their number in a contact typed by hand", world(), [X, ["type", "B", "p"], intoA, findsA, ["look", "A", "q"]], { answer: "merged-nobody" }],
  ["they write only after the merge", world(), [["type", "B", "p"], intoA, X, findsA, ["look", "A", "q"]], { answer: "merged-nobody" }],
  // The third fault the reviewer found
  ["merged with a harmless double, then the stranger's number is typed", world(), [["type", "D", "d"], ["merge", "D", "A"], X, ["type", "A", "p"], findsA, ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["the carried number is taken off and typed again before the first lookup", world(), [X, ["type", "B", "p"], intoA, ["edit", "A", "p", "p"], findsA, ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["the number came with a side that owns a unit too", world(), [X, ["type", "B", "p"], ["unit", "B"], intoA, findsA], { answer: "merged" }],
  // E7: the brokerage changed its account
  ["merged, then a new account, carried number", world(), [...proven, intoA, ["changeAccount", 2], X, findsA, ["look", "A", "q"]], { answer: "merged-nobody" }],
  ["a new account, then merged, number added later", world({ k: "X" }), [...proven, ["changeAccount", 2], intoA, ["type", "A", "k"], X, ["look", "A", "k"], ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["the same, found before they write", world({ k: "X" }), [...proven, ["changeAccount", 2], intoA, ["type", "A", "k"], ["look", "A", "k"], X, ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["the owner's own old number after both", world({ q: "O" }), [...proven, intoA, ["changeAccount", 2], ["write", "O"], ["look", "A", "q"]], { answer: "lookup", who: "O", reminder: false }],
  ["the same, their contact kept", world(), [...proven, intoB, ["changeAccount", 2], X, ["look", "B", "p"], ["look", "B", "q"]], { answer: "merged-nobody" }],
  ["merged, then a new account, number added later", world({ k: "X" }), [...proven, intoA, ["changeAccount", 2], X, ["type", "A", "k"], ["look", "A", "k"], ["look", "A", "q"]], { answer: LOCKED_LATE }],
  ["a new account, then merged, carried number", world(), [...proven, ["changeAccount", 2], intoA, X, findsA, ["look", "A", "q"]], { answer: "merged-nobody" }],
  ["the same, found before they write there", world(), [...proven, ["changeAccount", 2], intoA, findsA, X, ["look", "A", "q"]], { answer: "merged-nobody" }],
  ["never merged, a number typed a year after the change", world({ k: "O" }), [["changeAccount", 2], ["type", "A", "k"], ["write", "O"], ["look", "A", "k"]], { answer: "lookup", who: "O", reminder: true }],
  // E7: moved to a new contact
  ["the contact is taken out, a new one finds them", world(), [["type", "A", "p"], findsA, X, ["unitOff", "A"], ["remove", "A"], ["type", "C", "p"], ["unit", "C"], ["look", "C", "p"]], { answer: "lookup", reminder: true }],
  ["the same after a merge that locked them", world(), [...proven, intoA, ["unitOff", "A"], ["remove", "A"], ["type", "C", "p"], ["unit", "C"], ["look", "C", "p"]], { answer: LOCKED_LATE, call: null }],
  ["the same after a merge that did not lock them", world({ q: "X" }), [...proven, intoA, ["look", "A", "q"], ["unitOff", "A"], ["remove", "A"], ["type", "C", "p"], ["unit", "C"], ["look", "C", "p"]], { answer: "lookup" }],
  // E13: a call
  ["a claim whose number shows nobody", world({ q: null }), [X, ["save", "X", "S", "q"], ["look", "A", "q"]], { answer: "claimed-owner", call: "q" }],
  ["and the call opens it", world({ q: null }), [X, ["save", "X", "S", "q"], ["look", "A", "q"], ["call", "X"]], { answer: "call" }],
  ["not before the lookup", world(), [X, ["save", "X", "S", "q"]], { answer: "claimed-owner", call: null }],
  ["the owner has an old Zalo and the sure number shows them", world({ q: "O" }), [["type", "A", "y"], ["look", "A", "y"], ["takeOff", "A", "y"], ["write", "O"], ["look", "A", "q"], ["call", "O"]], { answer: "call", who: "O" }],
  ["after a merge, the own number has no Zalo", world(), [...proven, intoA, ["look", "A", "q"]], { answer: "merged-nobody", call: "q" }],
  ["the owner wrote first, the number was typed after", world(), [["edit", "A", "q", "k"], X, ["edit", "A", "k", "r"], ["save", "X", "S", "r"], ["look", "A", "r"]], { answer: "claimed-owner", call: null }],
  ["the number given on the former account is not sure", world({ p: null }), [X, ["type", "A", "p"], ["takeOff", "A", "q"], ["changeAccount", 2], X, ["save", "X", "S", "p"], findsA], { answer: "claimed-owner", call: null }],
  ["nor after the brokerage goes back to its first account", world({ p: null }), [X, ["type", "A", "p"], ["takeOff", "A", "q"], ["changeAccount", 2], ["changeAccount", 1], ["save", "X", "S", "p"], findsA], { answer: "claimed-owner", call: null }],
  ["a number from before the first connection is", world(), [["changeAccount", 2], X, ["save", "X", "S", "q"], ["look", "A", "q"]], { answer: "claimed-owner", call: "q" }],
  // The three dead ends on a new account. Every number of the owner typed after the first connection: no way out; one from before: a call
  ["a new account, nobody is found, every number typed after the first connection", world(), [["type", "A", "r"], ["takeOff", "A", "q"], ["changeAccount", 2], X, ["save", "X", "S", "r"], ["look", "A", "r"]], { answer: "claimed-owner", call: null }],
  ["a new account, the impostor was found first, every number typed after the first connection", world({ r: "O" }), [["type", "A", "r"], ["takeOff", "A", "q"], ...impostorFirst, ["look", "A", "r"]], { answer: "claimed-other-person", who: "O", call: null }],
  ["the same with a number from before the first connection: a call may be made", world({ q: "O" }), [...impostorFirst, ["look", "A", "q"]], { answer: "claimed-other-person", who: "O", call: "q" }],
  ["and the call opens the owner", world({ q: "O" }), [...impostorFirst, ["look", "A", "q"], ["call", "O"]], { answer: "call", who: "O" }],
  ["and sets the impostor aside", world({ q: "O" }), [...impostorFirst, ["look", "A", "q"], ["call", "O"]], { answer: "other-confirmed", who: "Y", call: null }],
  ["merged while the owner had no number of their own, then a new account", world(), [...proven, ["takeOff", "A", "q"], intoA, ["changeAccount", 2], X, findsA], { answer: "merged-no-number", call: null }],
  ["the owner's old number is taken off and typed again after the first message", world({ q: null }), [X, ["edit", "A", "q", "q"], ["save", "X", "S", "q"], ["look", "A", "q"]], { answer: "claimed-owner", call: null }],
  ["an old message leaves the number not sure: no call", world(), [["type", "A", "r"], ["takeOff", "A", "q"], X, ["save", "X", "S", "r"], ["look", "A", "r"], ["oldMessage", "X"]], { answer: "claimed-owner", call: null }],
  ["the same after the call: locked again", world(), [["type", "A", "r"], ["takeOff", "A", "q"], X, ["save", "X", "S", "r"], ["look", "A", "r"], ["call", "X"], ["oldMessage", "X"]], { answer: "late-message", call: null }],
  ["a number whose side nobody can tell", world(), [["type", "A", "w", { unknown: true }], ["takeOff", "A", "q"], ["type", "D", "d"], ["merge", "D", "A"], X, ["save", "X", "S", "w"], ["look", "A", "w"]], { answer: "claimed-owner", call: null }],
  ["the number called is edited", world(), [X, ["save", "X", "S", "q"], ["look", "A", "q"], ["call", "X"], ["edit", "A", "q", "r"]], { answer: "number-changed", call: null }],
  ["the owner is merged once more", world(), [X, ["save", "X", "S", "q"], ["look", "A", "q"], ["call", "X"], ["type", "D", "d"], ["merge", "D", "A"]], { answer: "merged-nobody", call: "q" }],
  ["erased with the owner, writes again: the same limit", world(), [X, ["type", "A", "p"], ["look", "A", "p"], ["erase", "A"], ["type", "C", "p"], ["unit", "C"], X, ["look", "C", "p"]], { answer: "lookup" }],
  ["forgotten after 30 days, writes on day 40: the limit on the card", world({ p: null }), [["takeOff", "A", "q"], X, ["type", "A", "p"], ["forget", "X"], X, ["save", "X", "S", "p"], findsA], { answer: "claimed-owner", call: "p" }],
];

// E13: A stands beside the impostor Y; the sure number shows O; the team lead calls and names O.
const taken = [["write", "O"], ["write", "Y"], ["type", "A", "y"], ["look", "A", "y"]];
const named = story(world({ q: "O" }), ...taken, ["look", "A", "q"], ["call", "O"]);
const Y = { who: "Y" };
CASES.push(
  ["the one named may be sent to", named, [], { answer: "call", who: "O" }],
  ["the one set aside may not", named, [], { ...Y, answer: "other-confirmed", call: null }],
  ["set aside: the sure number shows O again", named, [["look", "A", "q"]], { ...Y, answer: "other-confirmed" }],
  ["set aside: found again", named, [["look", "A", "y"]], { ...Y, answer: "other-confirmed" }],
  ["set aside: the number called is edited, found again", named, [["edit", "A", "q", "k"], ["look", "A", "y"]], { ...Y, answer: "other-confirmed" }],
  ["set aside: merged once more", named, [["type", "D", "d"], ["merge", "D", "A"], ["look", "A", "y"]], { ...Y, answer: "other-confirmed" }],
  ["set aside: that side has no unit any more and is merged with their own contact", named, [["type", "B", "y"], ["unit", "B"], ["look", "B", "y"], ["unitOff", "A"], ["merge", "A", "B"]], { ...Y, answer: "other-confirmed", call: null }],
  ["the same, then a new account", named, [["type", "B", "y"], ["unit", "B"], ["unitOff", "A"], ["merge", "A", "B"], ["changeAccount", 2], ["look", "B", "y"], ["write", "Y"]], { ...Y, answer: "once-set-aside" }],
  ["a call at the other side told two others apart: nobody else is held by it", named, [["type", "B", "p"], ["unit", "B"], X, ["look", "B", "p"], ["unitOff", "A"], ["merge", "A", "B"]], { who: "X", answer: "lookup" }],
  ["set aside before they ever wrote here, their number is typed again", world({ q: "O" }), [["write", "O"], ["type", "A", "y"], ["look", "A", "y"], ["look", "A", "q"], ["call", "O"], ["edit", "A", "y", "y"], ["look", "A", "y"], ["write", "Y"]], { ...Y, answer: "other-confirmed" }],
  ["held by a late number, then merged with the contact whose own number and unit are theirs", world(), [["type", "D", "d"], ["merge", "D", "A"], X, ["type", "A", "p"], ["look", "A", "p"], ["unitOff", "A"], ["type", "B", "p"], ["unit", "B"], ["look", "B", "p"], ["merge", "A", "B"]], { answer: "lookup", reminder: true }],
  ["the same while the first side still has its unit", world(), [["type", "D", "d"], ["merge", "D", "A"], X, ["type", "A", "p"], ["look", "A", "p"], ["type", "B", "p"], ["unit", "B"], ["look", "B", "p"], ["merge", "A", "B"]], { answer: "merged" }],
  ["set aside: an old message of O arrives", named, [["oldMessage", "O"]], { ...Y, answer: "other-confirmed" }],
  ["set aside: a new account, found before writing", named, [["changeAccount", 2], ["look", "A", "y"], ["write", "Y"]], { ...Y, answer: "once-set-aside" }],
  ["set aside: a new account, written before found", named, [["changeAccount", 2], ["write", "Y"], ["look", "A", "y"]], { ...Y, answer: "once-set-aside" }],
  ["the number called finds the owner on the new account", named, [["changeAccount", 2], ["write", "O"], ["look", "A", "q"]], { answer: "lookup", who: "O" }],
  // The first of the reviewer's two smaller points: a way back for the owner who returns to the old Zalo
  ["the sure number shows the one set aside: a new call may be made", named, [["zalo", "q", "Y"], ["look", "A", "q"]], { ...Y, answer: "other-confirmed", call: "q" }],
  ["the new call opens them", named, [["zalo", "q", "Y"], ["look", "A", "q"], ["call", "Y"]], { ...Y, answer: "call" }],
  ["and sets the first one aside", named, [["zalo", "q", "Y"], ["look", "A", "q"], ["call", "Y"]], { answer: "other-confirmed", who: "O" }],
  ["set aside at a contact taken out of the book, then the owner of a new one", named, [["unitOff", "A"], ["remove", "A"], ["type", "C", "y"], ["unit", "C"], ["look", "C", "y"]], { ...Y, answer: "lookup" }],
  // The second: a call that told two people apart is not replaced by a lookup
);
const between = story(world({ r: "O" }), ["type", "A", "r"], ["takeOff", "A", "q"], ...taken, ["look", "A", "r"], ["call", "O"]);
CASES.push(
  ["looked up again after the call, then an old message: locked", between, [["look", "A", "r"], ["oldMessage", "O"]], { answer: "late-message", who: "O", call: null }],
  ["the same when nobody was set aside: locked all the same", world({ r: null }), [["type", "A", "r"], ["takeOff", "A", "q"], X, ["save", "X", "S", "r"], ["look", "A", "r"], ["call", "X"], ["zalo", "r", "X"], ["look", "A", "r"], ["oldMessage", "X"]], { answer: "late-message", call: null }],
  ["and looked up once more after it: still locked", world({ r: null }), [["type", "A", "r"], ["takeOff", "A", "q"], X, ["save", "X", "S", "r"], ["look", "A", "r"], ["call", "X"], ["zalo", "r", "X"], ["oldMessage", "X"], ["look", "A", "r"]], { answer: "late-message", call: null }],
);

// The rounds after: a unit recorded with a number typed after a merge, two merges, the same lookup twice, found then saved
const after = (keep) => [...proven, ["unitOff", "A"], keep === "A" ? ["merge", "B", "A"] : ["merge", "A", "B"], ["type", keep, "n"], ["unit", keep, "n"]];
for (const keep of ["A", "B"]) {
  const both = [...proven, keep === "A" ? ["merge", "B", "A"] : ["merge", "A", "B"], ["type", keep, "n"], ["unit", keep, "n"]];
  const twice = [X, ["type", "D", "d"], keep === "A" ? ["merge", "D", "A"] : ["merge", "A", "D"], ["type", keep === "A" ? "A" : "D", "p"], ["type", "B", "b"]];
  const kept = keep === "A" ? "A" : "D";
  CASES.push(
    [`a unit is recorded with a number typed after the merge, ${keep} kept`, world(), after(keep), { answer: "merged" }],
    [`the same, and every number was looked up, ${keep} kept`, world(), [...after(keep), ["look", keep, "n"], ["look", keep, "q"], ["look", keep, "p"]], { answer: "merged-late" }],
    [`and the call goes to the number of the other side, never to theirs, ${keep} kept`, world(), [...after(keep), ["look", keep, "n"], ["look", keep, "q"], ["look", keep, "p"]], { answer: "merged-late", call: "q" }],
    [`the same beside a unit the owner had before, ${keep} kept`, world(), [...both, ["look", keep, "n"], ["look", keep, "q"], ["look", keep, "p"]], { answer: "merged-late", call: "q" }],
    [`the owner's first unit is taken off again, ${keep} kept`, world(), [...both, ["unitOff", "A"]], { answer: "merged" }],
    [`the unit is recorded with their own number, ${keep} kept`, world(), [...after(keep).slice(0, -2), ["unit", keep, "p"]], { answer: "lookup" }],
    [`two merges, their number typed between, never saved, ${keep} kept`, world(), [...twice, ["merge", "B", kept], ["look", kept, "p"], ["look", kept, "q"]], { answer: "merged-late" }],
    [`the same, the last merge the other way, ${keep} kept`, world(), [...twice, ["merge", kept, "B"], ["look", "B", "p"], ["look", "B", "q"]], { answer: "merged-late" }],
  );
}
CASES.push(
  ["nobody knows whose the unit is, and no number ever showed them: no number is surely the owner's", world(), [["type", "D", "d"], ["unitOff", "A"], ["merge", "D", "A"], ["type", "A", "n"], ["unit", "A", "n"], X, ["save", "X", "S", "q"], ["look", "A", "q"], ["look", "A", "d"], ["look", "A", "n"]], { answer: "claimed-owner", call: null }],
);
const someoneNew = [["type", "D", "d"], ["merge", "D", "A"], ["type", "A", "z"], ["look", "A", "z"], ["write", "Z"]];
CASES.push(
  ["found by a number added after the merge, wrote, the same number looked up again", world(), [...someoneNew, ["look", "A", "z"]], { who: "Z", answer: "lookup" }],
  ["looked up first, the contact saved after", world(), [X, ["find", "p"], ["link", "C", "p"], ["unit", "C", "p"]], { answer: "lookup", reminder: true }],
  ["the same into an owner who was merged", world(), [["type", "D", "d"], ["merge", "D", "A"], X, ["find", "p"], ["link", "A", "p"], ["look", "A", "q"]], { answer: "merged-late" }],
  ["looked up, then they write, and only then the number is saved into an owner who was merged", world(), [["type", "D", "d"], ["merge", "D", "A"], ["find", "p"], X, ["link", "A", "p"], ["look", "A", "q"]], { answer: "merged-late" }],
  ["the same into an owner somebody else stands at", world({ q: "O" }), [["look", "A", "q"], X, ["find", "p"], ["link", "A", "p"]], { answer: "claimed-other-person" }],
  ["set aside, then found and saved again", named, [["takeOff", "A", "y"], ["find", "y"], ["link", "A", "y"]], { ...Y, answer: "other-confirmed" }],
);

// The rounds after that: erasing another contact, being found where nobody owns a unit, and who stood there when 074 arrived
const savedFirst = story(world({ q: "O" }), ["write", "O"], ["save", "O", "S", "s"], ["write", "Y"], ["type", "A", "y"], ["look", "A", "y"], ["look", "A", "q"]);
const claimsA = [X, ["save", "X", "S", "q"]];
const foundAtB = [["type", "B", "p"], ["look", "B", "p"]];
const beforeRelease = story(world({ q: "O" }), ["write", "O"], ["look", "A", "q"], ["type", "A", "p"]);
const mergedBefore = story(beforeRelease, ["type", "D", "d"], ["merge", "D", "A"], ["release"]);
const intoOwner = [X, ...foundAtB, intoA, findsA];
CASES.push(
  ["saved as their own contact, then the owner's sure number shows them: a call may be made", savedFirst, [], { answer: "claimed-other-person", who: "O", call: "q" }],
  ["the contact they were saved as is erased after the call: their conversation stays", savedFirst, [["call", "O"], ["erase", "S"]], { answer: "call", who: "O" }],
  ["and the one set aside stays set aside", savedFirst, [["call", "O"], ["erase", "S"]], { ...Y, answer: "other-confirmed", call: null }],
  ["gave an owner's number, found at a contact without a unit", world(), [...claimsA, ...foundAtB], { answer: "claimed-owner", call: null }],
  ["the same, and the owner's number shows nobody: a call may be made", world(), [...claimsA, ...foundAtB, ["look", "A", "q"]], { answer: "claimed-owner", call: "q" }],
  ["and the call makes the conversation the owner's", world(), [...claimsA, ...foundAtB, ["look", "A", "q"], ["call", "X"]], { answer: "call" }],
  ["the same, and the number they gave is corrected", world(), [...claimsA, ...foundAtB, ["claim", "X", "k"]], { answer: "lookup" }],
  ["the contact without a unit turns out to own one", world(), [...claimsA, ...foundAtB, ["unit", "B"]], { answer: "lookup" }],
  ["an owner's number showed them, then found at a contact without a unit", world({ q: "O" }), [["look", "A", "q"], X, ["type", "A", "p"], findsA, ...foundAtB], { answer: "claimed-two", call: null }],
  ["the number they gave becomes an owner's after they were found", world(), [X, ["save", "X", "S", "k"], ...foundAtB, ["unit", "S"]], { answer: "claimed-owner" }],
  ["attached before 074, never merged: still open", story(beforeRelease, ["release"]), [], { answer: "lookup", who: "O" }],
  ["the same, and nobody else comes in after", story(beforeRelease, ["release"]), intoOwner, { answer: "merged-other" }],
  ["attached before 074 to an owner merged before: looked up again first", mergedBefore, [], { answer: "merged", who: "O" }],
  ["and open once their own number shows them", mergedBefore, [["look", "A", "q"]], { answer: "lookup", who: "O" }],
  ["somebody else is merged into that owner before that lookup: locked", mergedBefore, intoOwner, { answer: "merged", call: null }],
  ["the same, and every number was looked up: only a call", mergedBefore, [...intoOwner, ["look", "A", "q"], ["look", "A", "d"]], { answer: "merged-other", call: null }],
);

// One unit with two owners, who turn out to be the same contact
for (const [keep, merge] of [["A", intoA], ["B", intoB]])
  CASES.push(
    [`two owners of one unit are merged and only one of them is proven, ${keep} kept`, world(), [...proven, ["share", "B", "A"], merge], { answer: "merged" }],
    [`the same, both are proven, ${keep} kept`, world({ q: "X" }), [...proven, ["share", "B", "A"], ["look", "A", "q"], merge], { answer: "lookup" }],
  );

// Zalo gives a number to somebody else: what it showed before stays true of whom it showed, and whoever it shows now is new there
const ownerFound = [["write", "O"], ["look", "A", "q"]];
const nowTheirs = [["zalo", "q", "X"], ["look", "A", "q"]];
CASES.push(
  ["the owner's number goes to somebody who had written: locked, and the number is sure, so a call may be made", world({ q: "O" }), [...ownerFound, X, ...nowTheirs], { answer: "claimed-other-person", call: "q" }],
  ["and the owner it showed before is still answered", world({ q: "O" }), [...ownerFound, X, ...nowTheirs], { answer: "lookup", who: "O" }],
  ["it goes to somebody who writes only after: answered, as in ZL-2", world({ q: "O" }), [...ownerFound, ...nowTheirs, X], { answer: "lookup", reminder: false }],
  ["it goes to nobody: the owner is still answered", world({ q: "O" }), [...ownerFound, ["zalo", "q", null], ["look", "A", "q"]], { answer: "lookup", who: "O" }],
  ["the number that was called goes to somebody else: the call still names the owner", named, [X, ...nowTheirs], { answer: "call", who: "O" }],
  ["and whoever it shows now is locked; no call while another sure number shows somebody else", named, [X, ...nowTheirs], { answer: "claimed-other-person", call: null }],
);
for (const [keep, merge] of [["A", intoA], ["B", intoB]])
  CASES.push(
    [`the owner's own number goes to the stranger after the merge: locked, ${keep} kept`, world({ q: "O" }), [...ownerFound, ...proven, merge, ["zalo", "q", "X"], ["look", keep, "q"]], { answer: "merged-late", call: "q" }],
    [`and the owner it showed before is still answered, ${keep} kept`, world({ q: "O" }), [...ownerFound, ...proven, merge, ["zalo", "q", "X"], ["look", keep, "q"]], { answer: "lookup", who: "O" }],
    [`the owner is attached, and a number added after the merge shows them too: they are the one who is answered, ${keep} kept`, world({ q: "O", k: "O" }), [...ownerFound, ...proven, merge, ["type", keep, "k"], ["look", keep, "k"]], { answer: "lookup", who: "O" }],
    [`and the stranger who came along is not, ${keep} kept`, world({ q: "O", k: "O" }), [...ownerFound, ...proven, merge, ["type", keep, "k"], ["look", keep, "k"]], { answer: "merged-other" }],
    [`the stranger's number goes to the owner after the merge: the stranger stays locked, ${keep} kept`, world({ q: null }), [...proven, merge, ["look", keep, "q"], ["zalo", "p", "O"], ["look", keep, "p"]], { answer: "merged-nobody", call: "q" }],
  );

// The reviewer's own cases, as they were written
const attachedBefore074 = story(connected(story(start({ p: "X", q: "X", y: "Y" }), ["type", "A", "q"], ["unit", "A"])),
  ["type", "A", "y"], ["write", "Y"], ["look", "A", "y"], ["type", "D", "d"], ["merge", "D", "A"], ["release"]);
CASES.push(
  ["erasing the contact the owner was once saved as leaves the owner's conversation", world({ q: "O" }), [["write", "O"], ["save", "O", "S", "m"], ["look", "A", "q"], ["erase", "S"]], { answer: "lookup", who: "O" }],
  ["gave an owner's number, then shown by a number of a contact somebody else stands at", world({ b: "O" }),
    [["type", "B", "b"], ["type", "B", "p"], ["type", "A", "k"], ["write", "O"], ["look", "B", "b"], X, ["save", "X", "S", "k"], ["look", "B", "p"]], { answer: "claimed-owner" }],
  ["merged into an owner somebody stood at before 074, whose own number shows them", attachedBefore074, [X, ["type", "B", "p"], ["look", "B", "p"], intoA, ["look", "A", "q"], ["look", "A", "y"], ["look", "A", "d"]], { answer: "merged-other", call: null }],
);
for (const [keep, merge] of [["A", intoA], ["B", intoB]])
  CASES.push([`the owner's own number showed them, goes to somebody else, and then their other contact is merged: still answered, ${keep} kept`,
    world({ q: "X" }), [...proven, ["look", "A", "q"], ["zalo", "q", "O"], ["look", "A", "q"], merge], { answer: "lookup", reminder: false }]);

// Limit 6 of the plan, accepted by the owner: after a change of account nobody set aside before can be recognised
CASES.push(
  ["the called number shows the owner on the new account: answered", named, [["changeAccount", 2], ["write", "O"], ["look", "A", "q"]], { answer: "lookup", who: "O" }],
  ["the called number goes to the one set aside, on the same account: locked until a new call", named, [["zalo", "q", "Y"], ["look", "A", "q"]], { ...Y, answer: "other-confirmed", call: "q" }],
  ["the same after the brokerage changed its account: answered, which is limit 6 of the plan", named, [["changeAccount", 2], ["zalo", "q", "Y"], ["write", "Y"], ["look", "A", "q"]], { ...Y, answer: "lookup" }],
  ["any other number of the owner opens nobody there", named, [["changeAccount", 2], ["write", "Y"], ["look", "A", "y"]], { ...Y, answer: "once-set-aside" }],
);

// Found by the lots: a stranger erased with their own contact is new again (limit 4), and holds the owner's former number (limit 5)
CASES.push(["erased, then shown by the owner's former number typed again after a merge, before they write: answered as somebody new", world({ q: "O" }),
  [X, ["write", "O"], ["look", "A", "q"], ["zalo", "q", "X"], ["edit", "A", "q", "p"], ["save", "X", "S", "q"], ["erase", "S"], ["type", "B", "k"], intoB,
    ["type", "B", "q"], ["look", "B", "q"], X, ["look", "B", "p"]], { answer: "lookup" }]);

// The review of 65749ca1e. Erasing somebody who shares the number a stranger gave: the number is still the owner's, and so is the lock
const sharesQ = [...claimsA, ["type", "C", "q"]];
CASES.push(
  ["another contact has the number they gave too", world(), sharesQ, { answer: "claimed-two" }],
  ["and is erased: still locked, the owner still has the number", world(), [...sharesQ, ["erase", "C"]], { answer: "claimed-owner" }],
  ["the same when it is taken out of the book", world(), [...sharesQ, ["remove", "C"]], { answer: "claimed-owner" }],
  ["the same for somebody found at a contact of their own", world(), [...sharesQ, ["type", "B", "p"], ["look", "B", "p"], ["erase", "C"]], { answer: "claimed-owner" }],
  ["and is erased, then the owner too: what they said is gone", world(), [...sharesQ, ["erase", "C"], ["erase", "A"]], { answer: "stranger" }],
);
// Who came in by a number typed after their first word, before 074: the hour of the row is all there is, so the inbox reminds
CASES.push(["attached before 074 by a number typed after they wrote: open, with the reminder", story(world(), X, ["type", "A", "p"], findsA, ["release"]), [], { answer: "lookup", reminder: true }]);
// The owner's number showed somebody else last: nothing to look up, nobody to call from the inbox; the way out is at the contact
const shownOther = [X, ["type", "A", "p"], findsA, ["look", "A", "q"], ["write", "O"], ["save", "O", "S", "q"], ["zalo", "q", "O"]];
CASES.push(
  ["the owner gives a number that last showed somebody else: no number to call", world({ q: "X" }), shownOther, { answer: "claimed-other-person", who: "O", call: null }],
  ["and once the stranger's number is taken off and this one is looked up again at the contact: a call may be made", world({ q: "X" }), [...shownOther, ["takeOff", "A", "p"], ["look", "A", "q"]], { answer: "claimed-other-person", who: "O", call: "q" }],
);
// The called number goes to the one set aside and back to the owner: only while it shows them may they be called
const passedOn = [...taken, ["look", "A", "q"], ["call", "O"], ["zalo", "q", "Y"], ["look", "A", "q"]];
CASES.push(
  ["the called number shows the one set aside: a new call may be made", world({ q: "O" }), passedOn, { ...Y, answer: "other-confirmed", call: "q" }],
  ["and shows the owner again: no call for them any more", world({ q: "O" }), [...passedOn, ["zalo", "q", "O"], ["look", "A", "q"]], { ...Y, answer: "other-confirmed", call: null }],
);
// The advice of the card for a number that passed to somebody else: correct it at the contact first, then look up
const passed = world({ q: "O", k: "O" });
const correctedFirst = [...ownerFound, ["zalo", "q", "X"], ["edit", "A", "q", "k"], ["look", "A", "k"], X];
const lookedUpFirst = [...ownerFound, ...nowTheirs, X, ["edit", "A", "q", "k"], ["look", "A", "k"]];
CASES.push(
  ["the number is corrected first: the owner is answered", passed, correctedFirst, { answer: "lookup", who: "O" }],
  ["and whoever has the old number now is a stranger like any other", passed, correctedFirst, { answer: "stranger" }],
  ["looked up first, corrected after: the owner is locked, with no number to call", passed, lookedUpFirst, { answer: "claimed-other-person", who: "O", call: null }],
  ["and so is whoever has the old number", passed, lookedUpFirst, { answer: "number-changed" }],
);
// The contact they were saved as is a claim of its own: it stands when the number that said the same is gone from the contact
const savedAndOwner = [...theirs, ["unit", "B", "p"]];
CASES.push(
  ["the saved number is taken off the owner they were saved as: still a claim", world(), [...savedAndOwner, ["takeOff", "B", "p"]], { answer: "claimed-owner" }],
  ["the same when it is edited into another number", world(), [...savedAndOwner, ["edit", "B", "p", "k"]], { answer: "claimed-owner" }],
);
// A call on the former account that a merge has undone says who the owner was, and no longer that its number proves them
const calledThenNewAccount = [["changeAccount", 2], ["look", "A", "q"], ["write", "O"]];
const setAsideThere = [...taken, ["look", "A", "q"], ["call", "O"], ["type", "D", "d"]];
CASES.push(
  ["called on the former account, the call undone by a merge: the same number opens nothing", world({ q: "O" }), [...setAsideThere, ["merge", "D", "A"], ...calledThenNewAccount], { answer: "once-set-aside", who: "O" }],
  ["and without the merge it does", world({ q: "O" }), [...setAsideThere, ...calledThenNewAccount], { answer: "lookup", who: "O" }],
);
// The same with the other contact kept, and the way out after a late message: a call to a number older than that message
const twoOwners = connected(story(start({ p: "X", q: null, r: null, b: null }), ["type", "A", "q"], ["unit", "A"], ["type", "B", "b"], ["unit", "B"]));
CASES.push(
  ["never saved, their number in a contact typed by hand, which is kept", world(), [X, ["type", "B", "p"], intoB, ["look", "B", "p"], ["look", "B", "q"]], { answer: "merged-nobody" }],
  ["they write only after the merge, their contact kept", world(), [["type", "B", "p"], intoB, X, ["look", "B", "p"], ["look", "B", "q"]], { answer: "merged-nobody" }],
  ["locked by a late message, then called by a number older than it: open", twoOwners, [["type", "A", "r"], ["takeOff", "A", "q"], X, ["save", "X", "S", "r"], ["look", "A", "r"], ["call", "X"], ["oldMessage", "X"], intoA, ["look", "A", "b"], ["call", "X"]], { answer: "call" }],
);
// Three contacts and a unit nobody knows the side of: two sides are left that the stranger never came with, and one may be theirs too
const three = world({ q: null, n: null, d: null, p: "X" });
const threeMerged = [["type", "D", "d"], ["unitOff", "A"], ["type", "B", "p"], X, ["look", "B", "p"], ["merge", "B", "A"], ["merge", "D", "A"], ["type", "A", "n"], ["unit", "A", "n"], ["look", "A", "q"], ["look", "A", "d"], ["look", "A", "n"]];
// One owner, two contacts, one unit recorded for both: each side is surely an owner, so the number from before the merge is called
const twoOfOne = [["type", "B", "b"], ["share", "B", "A"], ["write", "O"], ["save", "O", "S", "q"], ["look", "A", "q"]];
CASES.push(
  ["three contacts, nobody knows whose the unit is: no number is surely the owner's", three, threeMerged, { answer: "merged-late", call: null }],
  ...[["B", "A"], ["A", "B"]].flatMap(([from, to]) => {
    const looked = [...twoOfOne, ["merge", from, to], ["look", to, "q"], ["look", to, "b"]];
    return [
      [`one owner, two contacts on one unit, Zalo shows nobody, ${to} kept: the number they gave is called`, world({ q: null, b: null }), looked, { answer: "claimed-owner", who: "O", call: "q" }],
      [`the unit is recorded again by a number typed after, ${to} kept: nobody knows any more`, world({ q: null, b: null, n: null }), [...looked, ["unitOff", null], ["type", to, "n"], ["unit", to, "n"], ["look", to, "n"]], { answer: "claimed-owner", who: "O", call: null }],
    ];
  }),
);
