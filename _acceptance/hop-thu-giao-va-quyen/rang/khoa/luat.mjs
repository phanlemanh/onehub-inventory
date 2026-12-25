// Who may be sent a message, as one pure rule. A conversation is locked unless one of three grounds stands, and the
// three are the whole list. Facts only come in: no event opens anything by itself, and nothing here is ever emptied.
// `app.messaging_lock` is written from this file and compared with it in `tests/db/giao-su-kien.db.test.ts`.
//
// Facts: s.t (now) · s.account, s.connectedAt, s.changedAt (first change of the brokerage's Zalo account, or null)
//   numbers {id, value, typedFor, at, goneAt, unknown?}   value: null once it is taken off · unknown: its side cannot be told
//   merges {from, to, at} · removed [contact] · units {at, side | null, live, listing}
//   convs {id, account, contact, saved, claim, startedAt, changedAt, leftMergeAt, before}
//     claim, saved: their word; kept when they are attached · before: where they already stood when 074 arrived, or null
//   found {number, conv | null, account, firstAt, lastAt}   one row for each number and who it showed; null: nobody
//   calls {conv, contact, number, at, over}   over: someone else stood at that owner when the team lead confirmed
// `off` leaves one clause out: `duyet.mjs` uses it to show that every clause is needed.

/** The contact that is kept now, or that was kept at a moment. */
export const root = (s, c, at = Infinity) => {
  for (let m; (m = s.merges.find((x) => x.from === c && x.at <= at)); ) c = m.to;
  return c;
};

/** The sides of a contact at a moment: itself, and whatever had been merged into it by then. */
export const sidesAt = (s, c, at = Infinity) => [
  c,
  ...s.merges.filter((m) => m.to === c && m.at <= at).flatMap((m) => sidesAt(s, m.from, m.at)),
];

const isShown = (s, v, value) => s.found.some((f) => f.conv === v.id && number(s, f.number).value === value);
const conv = (s, id) => s.convs.find((v) => v.id === id);
const number = (s, id) => s.numbers.find((n) => n.id === id);
const stands = (s, n) => n.goneAt === null && !s.removed.includes(root(s, n.typedFor));
export const standingAt = (s, c) => s.numbers.filter((n) => stands(s, n) && root(s, n.typedFor) === c);

/** A number speaks for the sides its contact had when it was typed. Late: that contact had been merged by then. */
export const covers = (s, n) => (n.unknown ? [] : sidesAt(s, n.typedFor, n.at));
export const isLate = (s, n) => covers(s, n).length !== 1;

/**
 * The side a unit's owner is on, told by the number the owner was recorded with. A number typed after a merge, or one that
 * two sides carry, tells nothing: null, and then every side is asked, whichever contact was kept.
 */
export const sideOfUnit = (s, c, value) => {
  const speaks = value === undefined ? [sidesAt(s, c)] : standingAt(s, c).filter((n) => n.value === value).map((n) => covers(s, n));
  return speaks.length === 1 && speaks[0].length === 1 ? speaks[0][0] : null;
};

/** The sides to prove: those with a live unit; none live, those that once had one; never one, none. */
export const askedSides = (s, c, liveOnly = false) => {
  const all = sidesAt(s, c);
  const mine = s.units.filter((u) => root(s, u.at) === c);
  const of = (units) => (units.some((u) => u.side === null) ? all : all.filter((x) => units.some((u) => u.side === x)));
  const live = of(mine.filter((u) => u.live));
  return live.length || liveOnly ? live : of(mine);
};
export const isOwner = (s, c) => askedSides(s, c).length > 0;

/** When a conversation counts as begun. After a change of account the person may have written before, unseen here. */
export const startOf = (s, v) =>
  v.startedAt !== null && s.changedAt !== null && v.startedAt > s.changedAt ? s.connectedAt : v.startedAt;
const wroteBefore = (v, at) => v.startedAt !== null && v.startedAt < at;

/** They stood at this owner before 074 and nothing was kept of the number that showed them: it may have been another side's. */
const stoodUnseen = (s, v, c) =>
  v.before !== null && root(s, v.before) === c && !s.found.some((f) => f.conv === v.id && f.firstAt === -Infinity);

/**
 * This person came in with another side of the merge, or may have: a number of that side showed them, or one was taken off
 * before this one was typed and nobody knows whose it was. The book keeps no number that was taken off (the owner,
 * 24/12: «Không giữ dấu»), so typing the stranger's number again cannot be recognised, only suspected.
 */
const cameWithAnother = (s, v, n, side) =>
  stoodUnseen(s, v, root(s, n.typedFor)) || s.numbers.some((m) => {
    const isOfAnother = root(s, m.typedFor) === root(s, n.typedFor) && covers(s, m).length < 2 && !covers(s, m).includes(side);
    const shown = s.found.filter((f) => f.number === m.id && f.conv !== null).map((f) => f.conv);
    return isOfAnother && (shown.includes(v.id) || (m.goneAt !== null && m.goneAt <= n.at && !shown.length));
  });

/**
 * May a number of this side be called? Nobody knows whose unit it is when its owner was recorded by a number that two sides may
 * have. Then the side is called only when it is the one side left that this person never came with: with nothing known, or two
 * sides left, no number is surely the owner's. A unit both of two contacts owned before they were merged is surely of both.
 */
const isCalled = (s, v, c, side, off) => {
  const cameBy = s.found.filter((f) => f.conv === v.id).map((f) => covers(s, number(s, f.number)))
    .filter((of) => of.length === 1 && root(s, of[0]) === c).map(([of]) => of);
  const all = sidesAt(s, c);
  const isOf = (u) => u.side === side || (all.length === 2 && u.wasBoth);
  return all.length === 1 || s.units.some((u) => u.live && root(s, u.at) === c && isOf(u)) ||
    (cameBy.length > 0 && !cameBy.includes(side) && (off.sureRest || all.every((x) => x === side || cameBy.includes(x))));
};

/** A number that cannot have come from this person: of a side with a live unit, not carried over, older than the start. */
export const isSure = (s, n, v, c, off = {}) => {
  const start = startOf(s, v);
  return (
    standingAt(s, c).includes(n) && start !== null && (off.sureHour || n.at < start) &&
    askedSides(s, c, true).some(
      (x) => (off.sureUnit || isCalled(s, v, c, x, off)) && (off.sureSide || covers(s, n).includes(x)) && (off.sureLate || !isLate(s, n) || !cameWithAnother(s, v, n, x)),
    )
  );
};

/** From when a finding makes somebody stand at an owner: a number looked up before it was typed there counts from the typing. */
const stoodFrom = (s, f) => Math.max(f.firstAt, number(s, f.number).at);

/** Did this person stand at that contact before a moment: found by one of its numbers, named by a call, or there when 074 came? */
const stoodThere = (s, v, there, at) =>
  (v.before !== null && root(s, v.before, at) === there) ||
  s.found.some((f) => f.conv === v.id && stoodFrom(s, f) < at && root(s, number(s, f.number).typedFor, at) === there) ||
  s.calls.some((k) => k.conv === v.id && k.at < at && root(s, k.contact, at) === there);

const callsAt = (s, c, account) => s.calls.filter((k) => root(s, k.contact) === c && conv(s, k.conv).account === account);

/** A call counts until another one at this owner, a number taken off, one more merge, or a start older than the number. */
export const callCounts = (s, k, off = {}) => {
  const v = conv(s, k.conv);
  const c = root(s, k.contact);
  return (
    v.contact !== null && root(s, v.contact) === c && !s.removed.includes(c) &&
    callsAt(s, c, v.account).at(-1) === k &&
    (off.callNumber || !s.numbers.some((n) => root(s, n.typedFor) === c && n.goneAt !== null && n.goneAt > k.at)) &&
    (off.callMerge || !s.merges.some((m) => m.at > k.at && root(s, m.to) === c)) &&
    (off.callStart || number(s, k.number).at < startOf(s, v))
  );
};

/** An old message arrived, and the number that was called is not older than the start any more: only another call helps. */
const isLateCall = (s, v, last) => last?.conv === v.id && number(s, last.number).at >= startOf(s, v);

/** Someone else already stood at this owner, on the same account, when the number showed this person. */
const wasTaken = (s, v, n, at) => {
  const there = root(s, n.typedFor, at);
  return s.convs.some(
    (j) =>
      j.id !== v.id && j.account === v.account && j.contact !== null && root(s, j.contact) === root(s, n.typedFor) &&
      stoodThere(s, j, there, at),
  );
};

/**
 * Set aside: the last call at this owner that concerns this person named somebody else. It follows the person, whatever is
 * merged, taken off or found later; only a later call that names them ends it.
 */
export const isSetAside = (s, v, c) => {
  const last = callsAt(s, c, v.account).filter((k) => k.conv === v.id || (k.over && stoodThere(s, v, root(s, k.contact, k.at), k.at))).at(-1);
  return last !== undefined && last.conv !== v.id;
};

/** The last call at this owner that told two people apart on another account, where nobody of today can be recognised. */
const toldElsewhere = (s, v, c) =>
  s.calls.filter((k) => k.over && root(s, k.contact) === c && conv(s, k.conv).account !== v.account).at(-1);

/** Does this one finding prove this person for this side? Every line is a reason why not. */
const proves = (s, f, v, side, off) => {
  const n = number(s, f.number);
  const from = stoodFrom(s, f);
  const wrote = wroteBefore(v, from);
  if (!off.gone && !stands(s, n)) return false;
  if (!off.side && !covers(s, n).includes(side)) return false;
  if (!off.late && isLate(s, n) && wrote) return false;
  if (!off.lateCarried && isLate(s, n) && cameWithAnother(s, v, n, side)) return false;
  if (!off.lateAccount && isLate(s, n) && s.changedAt !== null && from > s.changedAt) return false;
  if (!off.moved && v.leftMergeAt !== null && n.at >= v.leftMergeAt) return false;
  if (!off.taken && wrote && wasTaken(s, v, n, from)) return false;
  const c = root(s, n.typedFor);
  if (!off.aside && isSetAside(s, v, c)) return false;
  const elsewhere = toldElsewhere(s, v, c);
  if (!off.elsewhere && elsewhere && !(f.number === elsewhere.number && (off.elsewhereCounts || callCounts(s, elsewhere, off)))) return false;
  return true;
};
export const isProven = (s, v, side, off = {}) =>
  s.found.some((f) => f.conv === v.id && proves(s, f, v, side, off));

/** Every side with a unit is proven; when no side ever had one, any side is enough. */
const allProven = (s, v, c, off) => {
  const asked = askedSides(s, c);
  return asked.length && !off.every
    ? asked.every((x) => isProven(s, v, x, off))
    : sidesAt(s, c).some((x) => isProven(s, v, x, off));
};

/**
 * The contacts a stranger points at: by the number they gave, by every number Zalo showed them for, and by the contact
 * somebody saved them as. Correcting what they said does not take back what a lookup showed.
 */
export const claimed = (s, v, off = {}) => [
  ...new Set([
    ...s.numbers.filter((n) => stands(s, n) && (n.value === v.claim || (!off.shown && isShown(s, v, n.value)))).map((n) => root(s, n.typedFor)),
    ...(!off.saved && v.saved !== null && !s.removed.includes(root(s, v.saved)) ? [root(s, v.saved)] : []),
  ]),
];

/** The owners this person points at, other than the one they stand at; `two`: at more than one, or by a number two contacts have. */
export const pointsAt = (s, v, off = {}) => {
  const at = claimed(s, v, off);
  const here = v.contact === null ? null : root(s, v.contact);
  const owners = at.filter((c) => c !== here && isOwner(s, c));
  const isShared = (value) => new Set(s.numbers.filter((n) => stands(s, n) && n.value === value).map((n) => root(s, n.typedFor))).size > 1;
  const values = [v.claim, ...s.found.filter((f) => f.conv === v.id).map((f) => number(s, f.number).value)].filter((x) => x !== null);
  return { at, owners, two: owners.length > 1 || (!owners.length && at.length > 1) || values.some(isShared) };
};

/** Being found at a contact that never owned a unit settles nothing about the owner they say they are, or were shown to be. */
const isStillClaim = (s, v, off) =>
  !off.pointing && !isOwner(s, root(s, v.contact)) && pointsAt(s, v, off).owners.length > 0;

/** The whole list of grounds, whether or not the person has written yet: ZL-5 asks it for a first message. */
export const basis = (s, v, off = {}) => {
  if (v.account !== s.account) return null;
  if (v.contact === null) {
    const at = claimed(s, v, off);
    return off.claim || (at.length <= 1 && !at.some((c) => isOwner(s, c))) ? "stranger" : null;
  }
  const c = root(s, v.contact);
  const last = callsAt(s, c, v.account).at(-1);
  if (last?.conv === v.id && callCounts(s, last, off)) return "call";
  if (!off.lateMessage && isLateCall(s, v, last)) return null;
  if (isStillClaim(s, v, off)) return null;
  if (!off.changed && v.changedAt !== null) return null;
  return allProven(s, v, c, off) ? "lookup" : null;
};

/** May this person be answered, and on what ground? Null: locked. */
export const ground = (s, v, off = {}) => (v.startedAt === null ? null : basis(s, v, off));

/** Locked because of a merge: written on a conversation when its contact is taken out of the book. */
export const isMergeLocked = (s, v) => {
  if (v.contact === null || v.startedAt === null) return false;
  const c = root(s, v.contact);
  const last = callsAt(s, c, v.account).at(-1);
  return sidesAt(s, c).length > 1 && !(last?.conv === v.id && callCounts(s, last)) && !allProven(s, v, c, { gone: true });
};

/** Open thanks to a number that was typed after this person may have written: the inbox says so once. */
export const needsReminder = (s, v) => {
  if (ground(s, v) !== "lookup") return false;
  const old = { ...s, found: s.found.filter((f) => number(s, f.number).at < startOf(s, v)) };
  return ground(old, v) !== "lookup";
};

const lastFound = (s, n, account) =>
  s.found.filter((f) => f.number === n.id && f.account === account).sort((a, b) => a.lastAt - b.lastAt).at(-1);

/** The numbers still to look up. One carried over from a side without a unit is offered only as somebody's claim. */
export const toLookUp = (s, v, c) => {
  const asked = askedSides(s, c);
  return standingAt(s, c).filter((n) => {
    const useful = !asked.length || covers(s, n).some((x) => asked.includes(x)) || ((v.contact === null || root(s, v.contact) !== c) && n.value === v.claim);
    const last = lastFound(s, n, v.account);
    return useful && (!last || (v.changedAt !== null && last.lastAt < v.changedAt));
  });
};

const isOccupied = (s, v, c) =>
  s.convs.some((j) => j.id !== v.id && j.account === v.account && j.contact !== null && root(s, j.contact) === c);

/** The sentence in the place of the button. First match wins; "unnamed" must never come out. */
export const why = (s, v) => {
  if (ground(s, v)) return null;
  if (v.startedAt === null) return "never-wrote";
  if (v.contact !== null && v.changedAt !== null) return "number-changed";
  if (v.account !== s.account) return "old-account";
  if (v.contact === null || isStillClaim(s, v, {})) {
    const { owners, two } = pointsAt(s, v);
    return two ? "claimed-two" : isOccupied(s, v, owners[0]) ? "claimed-other-person" : "claimed-owner";
  }
  const c = root(s, v.contact);
  const last = callsAt(s, c, v.account).at(-1);
  const sides = askedSides(s, c).length ? askedSides(s, c) : sidesAt(s, c);
  if (isLateCall(s, v, last)) return "late-message";
  if (isSetAside(s, v, c)) return "other-confirmed";
  if (last?.conv === v.id && last.over) return "claimed-other-person";
  if (toldElsewhere(s, v, c)) return "once-set-aside";
  if (sidesAt(s, c).length > 1 || v.leftMergeAt !== null) {
    const own = standingAt(s, c).filter((n) => covers(s, n).some((x) => sides.includes(x)));
    const showed = own.map((n) => lastFound(s, n, v.account)?.conv ?? null);
    if (toLookUp(s, v, c).length) return "merged";
    if (!own.length) return "merged-no-number";
    if (showed.some((id) => id !== null && id !== v.id)) return "merged-other";
    return showed.includes(v.id) ? "merged-late" : "merged-nobody";
  }
  return isOccupied(s, v, c) ? "claimed-other-person" : "unnamed";
};

const CALL_OPENS = new Set([
  "claimed-owner", "claimed-other-person", "other-confirmed", "once-set-aside", "late-message",
  "merged-other", "merged-late", "merged-nobody", "merged-no-number",
]);

/** The number a team lead may call to open this conversation, or null: the press and the dialog ask the same thing. */
export const callable = (s, v, off = {}) => {
  const lock = why(s, v);
  if (!CALL_OPENS.has(lock)) return null;
  const c = v.contact === null || isStillClaim(s, v, {}) ? pointsAt(s, v).owners[0] : root(s, v.contact);
  if (toLookUp(s, v, c).length) return null;
  const sure = standingAt(s, c).filter((n) => isSure(s, n, v, c, off));
  const showed = sure.map((n) => lastFound(s, n, v.account)?.conv ?? null);
  if (showed.some((id) => id !== null && id !== v.id)) return null;
  // Someone a call set aside comes back only when a sure number shows them now.
  if (lock === "other-confirmed" && !showed.includes(v.id)) return null;
  const best = sure[Math.max(0, showed.indexOf(v.id))];
  return best ? { contact: c, number: best.id } : null;
};
