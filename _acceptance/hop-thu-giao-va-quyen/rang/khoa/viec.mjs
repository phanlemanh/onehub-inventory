// What may happen to a brokerage, each as a pure step on the facts of `luat.mjs`. A step writes what happened and
// decides nothing about locks. `null`: it cannot happen in this state. `s.wrong` names a fact to write wrongly on purpose:
// `duyet.mjs` shows that it notices.
import { callable, isMergeLocked, isOwner, pointsAt, root, sideOfUnit, sidesAt, standingAt } from "./luat.mjs";

/** Nobody has written, Zalo is connected at 10; `zalo` says whose Zalo account answers to a number. */
export const start = (zalo) => ({
  t: 0, account: 1, connectedAt: 10, changedAt: null, zalo, firstZalo: zalo, contacts: [], numbers: [], merges: [], removed: [], units: [],
  convs: [], found: [], calls: [], sought: {}, log: [],
});

const idOf = (person, account) => `${person}${account}`;
export const convOf = (s, person, account = s.account) => s.convs.find((v) => v.id === idOf(person, account)) ?? null;
const put = (s, v) => ({ ...s, convs: [...s.convs.filter((x) => x.id !== v.id), v] });
const isLive = (s, c) => s.contacts.includes(c) && root(s, c) === c && !s.removed.includes(c);
const fresh = (s, person) => ({
  id: idOf(person, s.account), person, account: s.account, contact: null, saved: null, claim: null, startedAt: null,
  changedAt: null, leftMergeAt: null, before: null,
});

const typed = (s, c, value, more = {}) => ({
  ...s,
  contacts: s.contacts.includes(c) ? s.contacts : [...s.contacts, c],
  numbers: [...s.numbers, { id: `n${s.numbers.length + 1}`, value, typedFor: c, at: s.t, goneAt: null, ...more }],
});
const takenOff = (s, c, value) => {
  const gone = standingAt(s, c).filter((n) => n.value === value);
  if (!gone.length) return null;
  return {
    ...s,
    numbers: s.numbers.map((n) => (gone.includes(n) ? { ...n, value: null, goneAt: s.t } : n)),
    convs: s.convs.map((v) => (v.contact !== null && root(s, v.contact) === c ? { ...v, changedAt: s.t } : v)),
  };
};

const steps = {
  /** A person writes to the brokerage's present account. */
  write: (s, person) => {
    const v = convOf(s, person) ?? fresh(s, person);
    return v.startedAt === null ? put(s, { ...v, startedAt: s.t }) : null;
  },
  /** A message written soon after the account was connected arrives only now: the conversation began earlier. */
  oldMessage: (s, person) => {
    const v = convOf(s, person);
    const early = (s.account === 1 ? s.connectedAt : s.changedAt) + 0.5;
    return v?.startedAt > early ? put(s, { ...v, startedAt: early }) : null;
  },
  type: (s, c, value, more) =>
    (s.contacts.includes(c) && !isLive(s, c)) || standingAt(s, c).some((n) => n.value === value) ? null : typed(s, c, value, more),
  takeOff: (s, c, value) => (isLive(s, c) ? takenOff(s, c, value) : null),
  /** A list of numbers is a set: editing one into a number that already stands there only takes the old one off. */
  edit: (s, c, value, next) => {
    const after = isLive(s, c) ? takenOff(s, c, value) : null;
    return after && (standingAt(after, c).some((n) => n.value === next) ? after : typed(after, c, next));
  },
  /**
   * Somebody saves a stranger, once: a new contact when the number is nobody's, only their word when it is somebody's. By a number
   * that is written as their word already, only where it makes a contact: it was corrected into one that is new to the book.
   */
  save: (s, person, c, value) => {
    const v = convOf(s, person);
    if (!v || v.startedAt === null || v.contact !== null || v.saved !== null || (v.claim !== null && v.claim !== value)) return null;
    const known = s.numbers.some((n) => n.value === value && n.goneAt === null && isLive(s, root(s, n.typedFor)));
    if (known) return v.claim === null ? put(s, { ...v, claim: value }) : null;
    return s.contacts.includes(c) ? null : put(typed(s, c, value), { ...v, saved: c, claim: value });
  },
  /** The number somebody gave is corrected in their conversation, as long as it is what locks it. */
  claim: (s, person, value) => {
    const v = convOf(s, person);
    const isRead = v?.startedAt != null && (v.contact === null || (!isOwner(s, root(s, v.contact)) && pointsAt(s, v).owners.length > 0));
    return isRead && v.claim !== null && v.claim !== value ? put(s, { ...v, claim: value }) : null;
  },
  /** An owner is recorded with a number of the contact; without one it is known only that the unit is this contact's. */
  unit: (s, c, value) =>
    isLive(s, c) && (value === undefined || standingAt(s, c).some((n) => n.value === value))
      ? { ...s, units: [...s.units, { at: c, side: s.wrong === "the unit takes the side of the contact that was kept" ? c : sideOfUnit(s, c, value), live: true, since: s.t, listing: s.t }] }
      : null,
  /** A second owner is recorded for a unit somebody else owns already. */
  share: (s, c, other) => {
    const unit = s.units.filter((u) => u.live && root(s, u.at) === other).sort((a, b) => a.listing - b.listing)[0];
    if (!unit || !isLive(s, c) || c === other || s.units.some((u) => u.live && u.listing === unit.listing && root(s, u.at) === c)) return null;
    return { ...s, units: [...s.units, { at: c, side: sideOfUnit(s, c), live: true, since: s.t, listing: unit.listing }] };
  },
  unitOff: (s, side) =>
    s.units.some((u) => u.live && u.side === side)
      ? { ...s, units: s.units.map((u) => (u.live && u.side === side ? { ...u, live: false, closedAt: s.t } : u)) }
      : null,
  /**
   * Contacts keeps one row for a unit both sides owned. It says nothing of a side any more, so that every side is asked. That both
   * owned it can still be read (`wasBoth`): from the row this very merge closed, while the other one stands.
   */
  merge: (s, from, to) => {
    if (!isLive(s, from) || !isLive(s, to) || from === to) return null;
    const at = (u) => (u.live ? root(s, u.at) : null);
    const isBoth = (u) => [from, to].every((c) => s.units.some((x) => at(x) === c && x.listing === u.listing));
    const units = s.units.map((u) => {
      if (!isBoth(u) || ![from, to].includes(at(u))) return u;
      return at(u) === from ? { ...u, live: false, closedAt: s.t } : { ...u, side: s.wrong === "a unit both sides owned keeps the side of the contact that was kept" ? u.side : null, wasBoth: s.wrong !== "nobody remembers that both owned a unit" };
    });
    return { ...s, units, merges: [...s.merges, { from, to, at: s.t }] };
  },
  /**
   * Migration 074 arrives. A unit and a number keep the side the old rows can still show: what was there before the first merge,
   * and of a kept contact's own numbers only when one contact was ever merged into it and nothing touched it since. Who is attached keeps where they
   * stand; a finding «from before» is written only at a contact that was never merged. No hour was kept for a single number:
   * each gets the last hour its row was written, and a kept contact's own ones the moment just before the merge.
   */
  release: (s) => {
    if (s.calls.length || s.convs.some((v) => v.before !== null)) return null;
    const firstMerge = (c) => Math.min(...s.merges.filter((m) => root(s, m.to) === root(s, c)).map((m) => m.at));
    const isTouched = (c) => s.numbers.some((n) => root(s, n.typedFor) === root(s, c) && (n.at > firstMerge(c) || n.goneAt > firstMerge(c)));
    const isLost = (n) => {
      const into = s.merges.filter((m) => m.to === n.typedFor).length;
      return into > 1 || (into === 1 && (root(s, n.typedFor) !== n.typedFor || isTouched(n.typedFor)));
    };
    const attached = s.convs.filter((v) => v.contact !== null);
    const writtenAt = (c) => Math.max(
      ...s.numbers.filter((n) => n.typedFor === c).flatMap((n) => [n.at, n.goneAt ?? n.at]), ...s.merges.filter((m) => m.from === c || m.to === c).map((m) => m.at));
    const hourOf = (n) => (!isLost(n) && s.merges.some((m) => m.to === n.typedFor) ? firstMerge(n.typedFor) - 0.5 : writtenAt(n.typedFor));
    return {
      ...s,
      numbers: s.numbers.map((n) => ({ ...n, at: hourOf(n), ...(isLost(n) ? { unknown: true } : {}) })),
      units: s.units.map((u) => (u.since > firstMerge(u.at) ? { ...u, side: null } : u)),
      convs: s.convs.map((v) => ({ ...v, before: s.wrong === "nobody is kept as standing there when 074 arrives" || v.contact === null ? null : root(s, v.contact) })),
      found: attached.filter((v) => sidesAt(s, root(s, v.contact)).length === 1).flatMap((v) =>
        standingAt(s, root(s, v.contact)).map((n) => ({ number: n.id, conv: v.id, account: v.account, firstAt: -Infinity, lastAt: -Infinity }))),
    };
  },
  /** «Tìm trên Zalo» at a contact; Zalo showing a stranger's number by itself is the same step. */
  look: (s, c, value, seenAt = s.t) => {
    const rows = isLive(s, c) ? standingAt(s, c).filter((n) => n.value === value) : [];
    if (!rows.length) return null;
    const person = s.zalo[value] ?? null;
    const note = (state, id) => ({
      ...state,
      found: rows.reduce((all, n) => {
        const old = all.find((f) => f.number === n.id && f.conv === id && f.account === s.account);
        const row = { number: n.id, conv: id, account: s.account, firstAt: s.wrong === "looking again moves the first hour" ? seenAt : (old?.firstAt ?? seenAt), lastAt: Math.max(old?.lastAt ?? seenAt, seenAt) };
        return [...all.filter((f) => f !== old), row];
      }, state.found),
    });
    if (person === null) return note(s, null);
    const v = convOf(s, person) ?? fresh(s, person);
    const at = v.contact === null ? null : root(s, v.contact);
    const taken = s.convs.some((j) => j.id !== v.id && j.account === s.account && j.contact !== null && root(s, j.contact) === c);
    const mayStand = v.startedAt === null || !taken;
    if (at === c) return note(put(s, { ...v, changedAt: null }), v.id);
    if ((at === null || s.removed.includes(at)) && mayStand) return note(put(s, { ...v, contact: c, changedAt: null, ...(s.wrong === "being found takes back what they said" ? { claim: null } : {}) }), v.id);
    return note(put(s, at === null ? { ...v, claim: v.claim ?? value } : v), v.id);
  },
  /** A number is looked up before any contact has it; the contact is saved after, and what was found goes with it. */
  find: (s, value) => ({ ...s, sought: { ...s.sought, [value]: s.t } }),
  link: (s, c, value) => {
    const after = s.sought[value] === undefined ? null : steps.type(s, c, value);
    return after && steps.look(after, c, value, s.sought[value]);
  },
  /** A team lead calls the number the dialog shows and confirms this person. */
  call: (s, person, off) => {
    const v = convOf(s, person);
    const may = v && callable(s, v, off);
    if (!may) return null;
    const over = s.convs.some((j) => j.id !== v.id && j.account === s.account && j.contact !== null && root(s, j.contact) === may.contact);
    return put({ ...s, calls: [...s.calls, { conv: v.id, contact: may.contact, number: may.number, at: s.t, over }] }, { ...v, contact: may.contact, claim: null });
  },
  changeAccount: (s, account) => (account === s.account ? null : { ...s, account, changedAt: s.changedAt ?? s.t, sought: {} }),
  /** Contacts refuses to take out someone who still owns a unit. */
  remove: (s, c) => {
    if (!isLive(s, c) || s.units.some((u) => u.live && root(s, u.at) === c)) return null;
    const first = Math.min(...s.merges.filter((m) => root(s, m.to) === c).map((m) => m.at));
    const convs = s.convs.map((v) =>
      v.contact === null || root(s, v.contact) !== c ? v : { ...v, changedAt: s.t, leftMergeAt: v.leftMergeAt ?? (isMergeLocked(s, v) ? first : null) });
    return { ...s, removed: [...s.removed, c], convs };
  },
  /**
   * Personal data erased: the conversations of the contact go, and those of a stranger saved as it. One that is another
   * contact's by now stays with that contact, with its calls. What they said of themselves goes too, unless somebody else in
   * the book still has that number: then it is that contact's, and goes when that one is erased.
   */
  erase: (s, c) => {
    if (!isLive(s, c)) return null;
    const isOthers = (value) => s.numbers.some((n) => n.value === value && n.goneAt === null && root(s, n.typedFor) !== c && isLive(s, root(s, n.typedFor)));
    const values = standingAt(s, c).map((n) => n.value).filter((x) => s.wrong === "erasing a contact takes back a number somebody else still has" || !isOthers(x));
    const isAt = (x) => x !== null && root(s, x) === c;
    const isGone = (v) => isAt(v.contact) || ((v.contact === null || s.wrong === "erasing a contact takes a conversation that has moved on") && isAt(v.saved));
    const gone = s.convs.filter(isGone).map((v) => v.id);
    return {
      ...s, removed: [...s.removed, c],
      convs: s.convs.filter((v) => !gone.includes(v.id))
        .map((v) => ({ ...v, claim: values.includes(v.claim) ? null : v.claim, saved: isAt(v.saved) ? null : v.saved })),
      found: s.found.filter((f) => !gone.includes(f.conv)), calls: s.calls.filter((k) => !gone.includes(k.conv)),
    };
  },
  /** Thirty days pass for a stranger nobody saved: nothing of them may be kept. */
  forget: (s, person) => {
    const v = convOf(s, person);
    return v && v.contact === null && v.saved === null
      ? { ...s, convs: s.convs.filter((x) => x !== v), found: s.found.filter((f) => f.conv !== v.id) }
      : null;
  },
  /** Zalo's side: a number now answers for someone else, or for nobody. */
  zalo: (s, value, person) => (s.zalo[value] === person ? null : { ...s, zalo: { ...s.zalo, [value]: person } }),
};

/** One step, one unit of time later, or null when it cannot happen. */
export const step = (s, [kind, ...args]) => {
  const after = steps[kind]({ ...s, t: s.t + 1 }, ...args);
  if (!after) return null;
  // `lost`: conversations that are gone for good, and with them the hour somebody first wrote.
  const lost = s.convs.filter((v) => !after.convs.some((x) => x.id === v.id)).map((v) => v.id);
  // `joined`: who came to stand at a contact in this step, other than by a merge.
  const joined = after.convs
    .filter((v) => v.contact !== null && v.contact !== (s.convs.find((x) => x.id === v.id)?.contact ?? null)).map((v) => ({ id: v.id, contact: v.contact }));
  // `showed`: who Zalo answered with, for a number that was looked up now or before the contact was saved.
  const showed = kind === "look" ? s.zalo[args[1]] : kind === "link" ? after.zalo[args[1]] : undefined;
  return { ...after, log: [...s.log, { at: s.t + 1, kind, args, account: s.account, lost, joined, showed }] };
};
/** A whole story; it throws when a step cannot happen, so a case never passes because its story broke. */
export const story = (s, ...all) =>
  all.reduce((now, one) => {
    const after = step(now, one);
    if (!after) throw new Error(`cannot happen: ${one.join(" ")} after ${now.log.map((x) => [x.kind, ...x.args].join(" ")).join(" · ")}`);
    return after;
  }, s);
/** Connect Zalo: everything typed before is older than the first connection. */
export const connected = (s) => ({ ...s, t: Math.max(s.t, s.connectedAt) });
