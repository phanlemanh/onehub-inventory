// Every order of events up to a depth, from states where a lock was once lost. What is asked of each step comes from
// the log of what happened, not from the clauses of `luat.mjs`.
import { askedSides, basis, callable, ground, isOwner, isProven, needsReminder, root, sidesAt, why } from "./luat.mjs";
import { connected, start, step, story } from "./viec.mjs";

const world = (zalo = {}) =>
  connected(story(start({ p: "X", q: "O", y: "Y", ...zalo }), ["type", "A", "q"], ["unit", "A"]));
const taken = [["write", "O"], ["write", "X"], ["type", "A", "p"], ["look", "A", "p"]];

/** Where each walk begins: X is always the stranger, `p` is their number and nobody typed it before they wrote. */
export const STARTS = {
  "X wrote": story(world(), ["write", "X"]),
  "X is saved, not proven": story(world(), ["write", "X"], ["save", "X", "B", "p"]),
  "X is proven at their own contact": story(world(), ["write", "X"], ["save", "X", "B", "p"], ["look", "B", "p"]),
  "the owner was merged once, X wrote": story(world(), ["type", "D", "d"], ["merge", "D", "A"], ["write", "X"]),
  "X is locked after a merge": story(world(), ["write", "X"], ["save", "X", "B", "p"], ["look", "B", "p"], ["merge", "B", "A"]),
  "X was set aside by a call": story(world(), ...taken, ["look", "A", "q"], ["call", "O"]),
  "the owner was confirmed, their number has no Zalo": story(world({ q: null }), ["write", "X"], ["write", "O"], ["save", "O", "S", "q"], ["look", "A", "q"], ["call", "O"]),
  "X gave the owner's number": story(world(), ["write", "X"], ["save", "X", "S", "q"]),
  "the owner was saved as a contact of their own, then confirmed": story(world(), ["write", "O"], ["save", "O", "S", "s"], ["write", "X"], ["type", "A", "p"], ["look", "A", "p"], ["look", "A", "q"], ["call", "O"]),
  "the owner stood there when 074 arrived": story(world(), ["write", "O"], ["look", "A", "q"], ["release"], ["write", "X"]),
  "the owner stood there when 074 arrived, merged before": story(world(), ["write", "O"], ["look", "A", "q"], ["type", "A", "p"], ["type", "D", "d"], ["merge", "D", "A"], ["release"], ["write", "X"], ["type", "B", "p"], ["look", "B", "p"]),
  "X wrote, then a new account": story(world(), ["write", "X"], ["changeAccount", 2]),
  "X was confirmed by a number younger than the connection, which is theirs now": story(world({ q: null }), ["type", "A", "k"], ["takeOff", "A", "q"], ["write", "X"], ["save", "X", "S", "k"], ["look", "A", "k"], ["call", "X"], ["zalo", "k", "X"]),
};

export const MENU = [
  ["write", "X"], ["write", "O"], ["oldMessage", "X"], ["oldMessage", "O"],
  ["type", "A", "p"], ["type", "A", "k"], ["edit", "A", "q", "p"], ["edit", "A", "p", "p"], ["edit", "A", "q", "q"], ["takeOff", "A", "q"],
  ["type", "B", "p"], ["save", "X", "B", "p"], ["save", "O", "S", "q"], ["claim", "X", "k"], ["save", "X", "S", "q"], ["claim", "X", "q"],
  ["type", "B", "k"], ["type", "B", "q"], ["remove", "C"], ["find", "p"], ["link", "C", "p"], ["link", "A", "p"],
  ["unit", "A"], ["unit", "B"], ["unit", "A", "q"], ["unit", "A", "p"], ["unit", "A", "k"], ["unit", "B", "p"], ["unit", "B", "k"],
  ["unitOff", "A"], ["unitOff", "B"], ["unitOff", null], ["share", "B", "A"], ["share", "C", "A"],
  ["merge", "B", "A"], ["merge", "A", "B"], ["merge", "D", "A"],
  ["look", "A", "p"], ["look", "A", "q"], ["look", "B", "p"], ["look", "B", "q"], ["look", "C", "p"], ["look", "A", "k"], ["look", "B", "k"], ["call", "O"], ["call", "X"],
  ["changeAccount", 1], ["changeAccount", 2], ["remove", "A"], ["remove", "B"], ["type", "C", "p"], ["unit", "C"], ["erase", "A"], ["erase", "B"], ["erase", "S"],
  ["zalo", "q", "X"],
];
/** The same with a third person Y, two more contacts, a third account and what the reviewer added: walked less deep. */
export const WIDE = [
  ...MENU,
  ["type", "A", "y"], ["type", "B", "y"], ["type", "C", "y"], ["look", "A", "y"], ["look", "B", "y"], ["look", "C", "y"],
  ["write", "Y"], ["oldMessage", "Y"], ["save", "Y", "U", "y"], ["save", "Y", "U", "u"], ["claim", "Y", "q"], ["claim", "O", "p"], ["call", "Y"],
  ["type", "C", "q"], ["look", "C", "q"], ["type", "D", "d"], ["type", "D", "p"], ["look", "D", "p"], ["look", "D", "d"], ["unit", "D"], ["unit", "S"],
  ["unitOff", "C"], ["unitOff", "D"], ["takeOff", "A", "p"], ["takeOff", "B", "p"], ["takeOff", "A", "k"],
  ["merge", "C", "A"], ["merge", "A", "C"], ["merge", "C", "B"], ["merge", "S", "A"], ["merge", "A", "S"], ["look", "S", "q"],
  ["remove", "S"], ["remove", "D"], ["erase", "C"], ["erase", "D"], ["erase", "U"], ["save", "O", "S", "m"], ["save", "X", "S", "m"],
  ["share", "A", "B"], ["share", "S", "A"], ["find", "q"], ["link", "A", "q"], ["link", "B", "q"], ["forget", "X"], ["forget", "O"], ["changeAccount", 3],
  ["zalo", "q", "O"], ["zalo", "p", "O"], ["zalo", "y", "X"],
];

/** What a log says does not change: it is told once for each log. */
const once = (tell) => {
  const known = new WeakMap();
  return (log) => known.get(log) ?? known.set(log, tell(log)).get(log);
};

/** Every number ever typed, told from the log alone: for which contact, from when, until when. A list of numbers is a set. */
const typedFor = once((log) =>
  log.reduce((all, { at, kind, args }) => {
    const isAt = (n, c) => n.until === Infinity && groupOf(log, c, at).includes(n.contact);
    const isEnd = { takeOff: (n) => n.value === args[1], edit: (n) => n.value === args[1], remove: () => true, erase: () => true }[kind];
    const ended = isEnd ? all.map((n) => (isAt(n, args[0]) && isEnd(n) ? { ...n, until: at } : n)) : all;
    const [contact, value] = { type: args, link: args, edit: [args[0], args[2]], save: [args[1], args[2]] }[kind] ?? [];
    const isThere = ended.some((n) => n.value === value && (kind === "save" ? n.until === Infinity : isAt(n, contact)));
    return contact === undefined || isThere ? ended : [...ended, { at, contact, value, until: Infinity }];
  }, []));
/** All contacts that had become one by a moment, whichever was kept. */
const mergesIn = once((log) => log.filter((e) => e.kind === "merge"));
const groupOf = (log, contact, at = Infinity) => {
  const group = new Set([contact]);
  const merges = mergesIn(log).filter((e) => e.at <= at);
  for (let size = 0; size !== group.size; ) {
    size = group.size;
    for (const { args } of merges) if (args.some((x) => group.has(x))) args.forEach((x) => group.add(x));
  }
  return [...group];
};
const firstMerge = (log, contact) => mergesIn(log).find((e) => e.args.includes(contact))?.at ?? Infinity;

/** When they first wrote, as far as anything may be kept: an erased conversation takes that hour with it. */
const firstWord = (s, person) =>
  Math.min(
    ...s.log
      .filter((x) => x.kind === "write" && x.args[0] === person)
      .filter((x) => !s.log.some((e) => e.at > x.at && e.lost.includes(`${person}${x.account}`)))
      .map((x) => x.at),
  );

/** Numbers that were this person's on Zalo at any time. */
const isOf = (s, person, value) => s.firstZalo[value] === person || s.log.some((e) => e.kind === "zalo" && e.args[0] === value && e.args[1] === person);

const isKept = (log, e, person) => !log.some((x) => x.at > e.at && x.lost.includes(`${person}${e.account}`));
const isLook = (e) => e.kind === "look" || e.kind === "link";

/** Whose unit it is, told from the log alone: of the one contact its number was typed for before any merge, or nobody knows. */
const ownersOf = (log, unit) => {
  const { kind, args: [at, number] } = log.find((e) => ["unit", "share"].includes(e.kind) && e.at === unit.since);
  const args = [at, kind === "unit" ? number : undefined];
  const group = groupOf(log, args[0], unit.since);
  const from = typedFor(log).filter(
    (n) => n.value === args[1] && n.at < unit.since && n.until > unit.since && group.includes(n.contact));
  const known = from.length === 1 && from[0].at < firstMerge(log, from[0].contact) ? [from[0].contact] : null;
  return args[1] === undefined && group.length === 1 ? group : (known ?? group);
};

/**
 * AC-7: whoever is not the owner of the unit is never open. Somebody is the owner of a unit when a number that is theirs was
 * typed for its contact before that contact was ever merged. Who was first heard of by a lookup is no stranger. Two limits are the card's: a number typed after they
 * first wrote may have come from them, and the inbox then says so; and with an erased conversation the hour of the first word
 * is gone, so that they come as somebody who had not written when a number showed them.
 */
const strangerFault = (s, v, off) => {
  if (ground(s, v, off) !== "lookup") return null;
  const typed = typedFor(s.log);
  const group = groupOf(s.log, v.contact);
  const units = s.units.filter((u) => group.includes(u.at));
  const asked = units.some((u) => u.live) ? units.filter((u) => u.live) : units;
  const isTheirs = (x) => typed.some((n) => n.contact === x && isOf(s, v.person, n.value) && n.at < firstMerge(s.log, x) && n.until === Infinity);
  const sides = [...new Set(asked.flatMap((u) => ownersOf(s.log, u)))];
  const isNewAgain = s.log.some((e) => e.lost.includes(v.id)) &&
    s.log.some((e) => isLook(e) && e.showed === v.person && e.at < firstWord(s, v.person) && isKept(s.log, e, v.person) && group.includes(e.args[0]));
  if (isNewAgain) return null;
  const firstTrace = s.log.find((e) => e.showed === v.person || (["write", "save", "claim", "call"].includes(e.kind) && e.args[0] === v.person));
  if (v.person !== "X" && firstTrace && isLook(firstTrace)) return null;
  const missing = sides.find((x) => !isTheirs(x));
  if (missing) return `open at ${missing}, whose number never showed them before it was merged`;
  const isLate = sides.some((x) => typed.every((n) => n.contact !== x || !isOf(s, v.person, n.value) || n.at > firstWord(s, v.person)));
  return isLate && !Object.keys(off).length && !needsReminder(s, v) ? "open by a number they may have given, without the reminder" : null;
};

/** AC-7: «Số tự khai … chưa phải bằng chứng». Nobody is open while they own nothing here and a number of theirs, given or shown, is an owner's. */
const claimFault = (s, v, off) => {
  if (!["stranger", "lookup"].includes(ground(s, v, off))) return null;
  const hasUnit = (c) => s.units.some((u) => groupOf(s.log, c).includes(u.at));
  const here = v.contact === null ? [] : groupOf(s.log, v.contact);
  if (v.contact !== null && hasUnit(v.contact)) return null;
  const typed = typedFor(s.log);
  const mine = s.log.filter((e) => e.account === v.account && isKept(s.log, e, v.person));
  const word = mine.filter((e) => ["save", "claim", "call"].includes(e.kind) && e.args[0] === v.person).at(-1);
  const said = word && { save: word.args[2], claim: word.args[1], call: null }[word.kind];
  // Erasing a contact takes the word along only when nobody else in the book still has that number.
  const isErased = s.log.some((e) => e.kind === "erase" && e.at > word?.at && typed.some((n) => n.value === said && n.until === e.at) &&
    !typed.some((n) => n.value === said && n.at < e.at && n.until > e.at));
  const shown = mine.filter((e) => isLook(e) && e.showed === v.person).map((e) => e.args[1])
    .filter((value) => typed.some((n) => n.value === value && n.until === Infinity && mine.some((e) => isLook(e) && e.showed === v.person && e.at >= n.at && e.args[1] === value && groupOf(s.log, e.args[0], e.at).includes(n.contact))));
  const owner = typed.find((n) =>
    n.until === Infinity && (shown.includes(n.value) || (!isErased && n.value === said)) && !here.includes(n.contact) && hasUnit(n.contact));
  return owner ? `open though ${owner.value} is a number of the owner ${owner.contact}` : null;
};

/** A number typed after a merge speaks for every side of it. AC-7: «đã nhắn từ trước khi còn là «Người chưa nhận ra» thì cuộc của họ vẫn khoá» at an owner somebody else came to first. */
const takenFault = (s, v, off) => {
  if (v.startedAt === null || ground(s, v, off) !== "lookup") return null;
  const now = groupOf(s.log, v.contact);
  const units = s.units.filter((u) => now.includes(u.at));
  const asked = units.some((u) => u.live) ? units.filter((u) => u.live) : units;
  const typed = typedFor(s.log);
  for (const x of new Set(asked.flatMap((u) => ownersOf(s.log, u)))) {
    const first = s.log.find((e) =>
      isLook(e) && e.account === v.account && e.showed === v.person && isKept(s.log, e, v.person) &&
      typed.some((n) => groupOf(s.log, n.contact, n.at).includes(x) && n.value === e.args[1] && n.at <= e.at && n.until > e.at) && groupOf(s.log, e.args[0], e.at).includes(x));
    if (!first || v.startedAt > first.at) continue;
    const there = groupOf(s.log, x, first.at);
    const other = s.log.filter((e) => e.at < first.at).flatMap((e) => e.joined).find((j) =>
      j.id !== v.id && j.id.endsWith(String(v.account)) && there.includes(j.contact) && s.convs.some((o) => o.id === j.id && now.includes(o.contact)));
    if (other) return `open at ${x}, where ${other.id} stood before they were found`;
  }
  return null;
};

/** AC-12: an old message made the number that was called no older than the first message. Locked, whatever was looked up. */
const lateMessageFault = (s, v, off) => {
  if (!ground(s, v, off) || v.contact === null || v.account !== 1) return null;
  const last = s.calls.filter((k) => root(s, k.contact) === root(s, v.contact) && k.conv.endsWith("1")).at(-1);
  if (last?.conv !== v.id) return null;
  return s.numbers.find((n) => n.id === last.number).at >= v.startedAt ? "open though the number that was called is not old enough" : null;
};

/**
 * AC-12: nobody a call set aside is sent to at that owner again, on any account, unless a later call names them. One exception
 * was accepted by the owner (limit 6 of the plan): once the brokerage has another account and Zalo gives the very number that was called to the one set aside,
 * nothing that may be kept tells them from the owner.
 */
const setAsideFault = (s, v, off) => {
  if (ground(s, v, off) !== "lookup") return null;
  const about = s.calls.filter((k) => root(s, k.contact) === root(s, v.contact) && k.over);
  const last = about.at(-1);
  const stoodThere = (e) => isLook(e) && e.at < last.at && e.showed === v.person && groupOf(s.log, last.contact, last.at).includes(e.args[0]);
  if (last && v.person !== "X" && !s.log.some(stoodThere)) return null;
  if (last && !last.conv.endsWith(String(v.account))) {
    const called = s.numbers.find((n) => n.id === last.number);
    const isHere = (e) => groupOf(s.log, v.contact).includes(e.args[0]);
    if (called.goneAt === null && s.firstZalo[called.value] !== v.person && s.log.some((e) => isLook(e) && isHere(e) && e.account === v.account && e.args[1] === called.value && e.showed === v.person)) return null;
  }
  return last && !last.conv.startsWith(v.person) ? "a person set aside by a call may be sent to" : null;
};

/** The number shown for a call is never one a stranger may have given: typed after the first word that is still kept. */
const callFault = (s, v, off) => {
  const may = callable(s, v, off);
  if (!may) return null;
  const n = s.numbers.find((x) => x.id === may.number);
  return isOf(s, v.person, n.value) && n.at >= firstWord(s, v.person) ? "the dialog shows the number of the stranger" : null;
};

/** ZL-5: whoever may be written to first may also be answered once they write, on the same ground. */
const firstMessageFault = (s, v, off) => {
  const open = v.startedAt === null && v.account === s.account ? basis(s, v, off) : null;
  if (!open) return null;
  const after = step(s, ["write", v.person]);
  const now = ground(after, after.convs.find((x) => x.id === v.id), off);
  return now === open ? null : "open for a first message, locked once they answer";
};

const STRANGER_EVENTS = new Set(["claim", "takeOff", "edit", "remove", "erase", "merge"]);

/** May this event open this conversation? Whatever is not named here may not. */
export const mayOpen = (before, after, v, [kind, ...args], off) => {
  const was = before.convs.find((x) => x.id === v.id);
  const now = ground(after, v, off);
  if (kind === "look" || kind === "link") return now === "lookup" && before.zalo[args[1]] === v.person;
  if (kind === "call") return now === "call" && args[0] === v.person;
  if (kind === "write") return now === "lookup" && args[0] === v.person && was.startedAt === null;
  if (["unit", "share", "unitOff"].includes(kind)) return now === "lookup";
  // A merge adds no proof: whoever it opens had already been proven for every side that holds a unit.
  if (kind === "merge" && now === "lookup") return askedSides(after, root(after, v.contact)).every((x) => isProven(before, was, x));
  if (kind === "changeAccount") return ground({ ...before, account: v.account }, was, off) === now;
  // The number they gave, or were shown by, is no owner's any more: a stranger again, or whoever they were found to be.
  return STRANGER_EVENTS.has(kind) && (now === "stranger" || (now === "lookup" && !isOwner(after, root(after, v.contact))));
};

/** What everybody is told: may they be answered, why not, which number would be called. */
const answers = (s, off) =>
  JSON.stringify(s.convs.map((v) => {
    const may = callable(s, v, off);
    return [v.id, ground(s, v, off), why(s, v), may && may.number];
  }).sort());

/** The same event where every merge kept the other contact. */
const mirrored = (m, [kind, ...args]) => {
  if (kind === "share") return step(m, [kind, ...args.map((x) => root(m, x))]);
  if (kind === "unitOff") return step(m, [kind, ...args]);
  if (kind === "merge") return step(m, [kind, root(m, args[1]), root(m, args[0])]);
  const at = { save: 1 }[kind] ?? 0;
  const isPlace = !["write", "oldMessage", "claim", "call", "changeAccount", "forget", "zalo", "find", "save", "release"].includes(kind);
  return step(m, [kind, ...args.map((x, i) => (isPlace && i === at ? root(m, x) : x))]);
};
/** The state the same log leads to when every merge keeps the other contact. */
export const mirrorOf = (s) => s.log.reduce(
  (m, e) => mirrored(e.at > 10 && m.t < 10 ? connected(m) : m, [e.kind, ...e.args]), { ...start(s.firstZalo), wrong: s.wrong });

/** Two things asked of every step. AC-7: «giữ bên nào cũng vậy». And the same number showing whom it showed last changes nothing. */
const pairFault = (s, event, after, mirror, off) => {
  if (!mirror) return "the same story cannot happen when the merge keeps the other contact";
  if (answers(after, off) !== answers(mirror, off)) return `keeping the other contact gives another answer: ${answers(after, off)} and ${answers(mirror, off)}`;
  if (event[0] !== "look") return null;
  const shown = s.zalo[event[2]] ?? null;
  const v = shown && s.convs.find((x) => x.id === `${shown}${s.account}`);
  if (shown && !v) return null;
  const isAgain = s.numbers
    .filter((n) => n.value === event[2] && root(s, n.typedFor) === event[1])
    .every((n) => s.found.filter((f) => f.number === n.id && f.account === s.account).sort((x, y) => x.lastAt - y.lastAt).at(-1)?.conv === (v?.id ?? null) &&
      s.found.some((f) => f.number === n.id && f.account === s.account));
  if (!isAgain || v?.changedAt != null) return null;
  return answers(s, off) === answers(after, off) ? null : `the same lookup again changed the answer: ${answers(s, off)} and ${answers(after, off)}`;
};

const keyOf = (s) => {
  const { log: _log, ...facts } = s;
  return JSON.stringify(facts);
};

/** Everything asked of one step. Returns the sentences of what went wrong, and notes what opened and why others are locked. */
const judge = (s, event, after, mirror, off, seen) => {
  const faults = [];
  const pair = pairFault(s, event, after, mirror, off);
  if (pair) faults.push(`${pair}: after ${after.log.map((x) => [x.kind, ...x.args].join(" ")).join(" · ")}`);
  const fault = (says, v) => faults.push(`${says}: ${v.id} after ${after.log.map((x) => [x.kind, ...x.args].join(" ")).join(" · ")}`);
  for (const v of after.convs) {
    const was = s.convs.find((x) => x.id === v.id);
    const now = ground(after, v, off);
    if (now && was && !ground(s, was, off)) {
      const key = `${event[0]} → ${now}`;
      seen.opened[key] = (seen.opened[key] ?? 0) + 1;
      if (!mayOpen(s, after, v, event, off)) fault(`an event opened a locked conversation (${why(s, was)}, ${event[0]})`, v);
    }
    const says = why(after, v);
    if (says) seen.names[says] = (seen.names[says] ?? 0) + 1;
    if (says === "unnamed") fault("a locked conversation has no sentence", v);
    for (const ask of [strangerFault, claimFault, takenFault, lateMessageFault, setAsideFault, callFault, firstMessageFault]) {
      const bad = ask(after, v, off);
      if (bad) fault(bad, v);
    }
  }
  return faults;
};
const nothingSeen = () => ({ states: 0, steps: 0, opened: {}, names: {}, faults: [] });

/** Walks every order of events to a depth. Returns what was seen; `off` leaves one clause of the rule out. */
export const walk = (from, depth, off = {}, stopAtFirst = false, menu = MENU) => {
  const seen = nothingSeen();
  let edge = [{ s: from, m: mirrorOf(from) }];
  const known = new Set([keyOf(from)]);
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (const { s, m } of edge) {
      for (const event of menu) {
        const after = step(s, event);
        if (!after) continue;
        seen.steps++;
        const mirror = m && mirrored(m, event);
        seen.faults.push(...judge(s, event, after, mirror, off, seen));
        if (stopAtFirst && seen.faults.length) return seen;
        const key = keyOf(after);
        if (known.has(key)) continue;
        known.add(key);
        seen.states++;
        next.push({ s: after, m: mirror });
      }
    }
    edge = next;
  }
  return seen;
};

/** The same numbers every run, so a story it finds can be found again. */
const dice = (seed) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

/** Long orders, drawn by lot: what needs more events than every order can be walked for. */
export const wander = (from, walks, length, seed, off = {}, stopAtFirst = false, menu = MENU) => {
  const seen = nothingSeen();
  const roll = dice(seed);
  for (let i = 0; i < walks; i++) {
    let s = from;
    let m = mirrorOf(from);
    for (let d = 0; d < length; d++) {
      const event = menu[Math.floor(roll() * menu.length)];
      const after = step(s, event);
      if (!after) continue;
      seen.steps++;
      const mirror = m && mirrored(m, event);
      const bad = judge(s, event, after, mirror, off, seen);
      seen.faults.push(...bad);
      if (stopAtFirst && bad.length) return seen;
      if (bad.length) break;
      s = after;
      m = mirror;
    }
  }
  return seen;
};
