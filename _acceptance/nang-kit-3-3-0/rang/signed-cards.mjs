// AC-7: on the fixed tree 7e620f0b, the Evidence-gate card of every signed record (signed-off or machine-cleared) is
// rendered by gate-card.js of kit v3.1.1 and of v3.3.0. Every card is byte-identical between the two kits except the
// one record the owner accepted at Hỏi-9 (english-query-words), whose card may change only in the machine-check count
// line and one added «eval mang kết quả từ lượt trước» line.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { cli, coreRoot, fetchKit, git, repoRoot, saveRun, short, worktree } from "./kit.mjs";
import { CARD_EXCEPTION, FIXED_TREE, NEW_KIT, OLD_KIT, SIGNED_STATES } from "./matrix.mjs";

// Slugs whose contract.md at `sha` has a signed status, read from git, not from the kit.
export function signedRecords(sha, root = repoRoot()) {
  const contracts = git(root, "ls-tree", "-r", "--name-only", sha, "--", "_acceptance")
    .split("\n")
    .filter((p) => /^_acceptance\/[^/]+\/contract\.md$/.test(p));
  return contracts
    .filter((p) => {
      const front = git(root, "show", `${sha}:${p}`).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
      const status = front.match(/^status:\s*(\S+)/m)?.[1];
      return SIGNED_STATES.includes(status);
    })
    .map((p) => p.split("/")[1])
    .sort();
}

export function renderCard(core, dir, slug) {
  const r = spawnSync(process.execPath, [join(core, "scripts/gate-card.js"), "--root", dir, "--slug", slug, "--gate", "2"], {
    cwd: dir,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: r.status, html: r.stdout ?? "" };
}

// The card as text lines, the way a person reads it: styles dropped, block ends as line breaks, tags removed.
export function cardText(html) {
  const decoded = html
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<(br|\/div|\/p|\/li|\/h\d|\/tr)[^>]*>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
  return decoded
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

// true when the two text cards differ in exactly the two lines the exception allows, and those lines keep their
// relation: old «a/n · c CHƯA» with a + c = n, new «n/n» with the same n, added «c eval mang …» with the same c.
export function onlyCarryLines(oldHtml, newHtml) {
  const a = cardText(oldHtml);
  const b = cardText(newHtml);
  const added = b.filter((l) => CARD_EXCEPTION.added.test(l));
  if (added.length !== 1 || a.some((l) => CARD_EXCEPTION.added.test(l))) return false;
  const b2 = b.filter((l) => !CARD_EXCEPTION.added.test(l));
  if (a.length !== b2.length) return false;
  const diff = a.map((l, i) => [l, b2[i]]).filter(([x, y]) => x !== y);
  if (diff.length !== 1) return false;
  const o = diff[0][0].match(CARD_EXCEPTION.countOld);
  const w = diff[0][1].match(CARD_EXCEPTION.countNew);
  const m = added[0].match(CARD_EXCEPTION.added);
  if (!o || !w || !m) return false;
  const [passedOld, total, notYet] = o.slice(1, 4).map(Number);
  const [passedNew, totalNew] = w.slice(1, 3).map(Number);
  return passedOld + notYet === total && passedNew === total && totalNew === total && Number(m[1]) === notYet;
}

// cards: Map slug -> {old: {status, html}, new: {status, html}}; want: the slugs counted from git.
export function judge(cards, want) {
  if (cards.size !== want.length) return { ok: false, line: `signed-cards: built ${cards.size} cards, want ${want.length}` };
  for (const slug of want) {
    const c = cards.get(slug);
    if (!c) return { ok: false, line: `signed-cards: no card for ${slug}` };
    for (const [tag, r] of [
      [OLD_KIT.tag, c.old],
      [NEW_KIT.tag, c.new],
    ])
      if (r.status !== 0 || !r.html) return { ok: false, line: `signed-cards: card of ${slug} did not render with kit ${tag} (exit ${r.status})` };
    if (c.old.html === c.new.html) continue;
    if (slug !== CARD_EXCEPTION.slug) return { ok: false, line: `signed-cards: card of ${slug} differs between kits` };
    if (!onlyCarryLines(c.old.html, c.new.html))
      return { ok: false, line: `signed-cards: ${CARD_EXCEPTION.slug} differs beyond the two carry lines` };
  }
  if (!want.includes(CARD_EXCEPTION.slug)) return { ok: false, line: `signed-cards: ${CARD_EXCEPTION.slug} is not signed at ${short(FIXED_TREE)}` };
  return {
    ok: true,
    line: `signed-cards: ${want.length} records signed-off or machine-cleared at ${short(FIXED_TREE)}; gate cards of kit ${OLD_KIT.tag} and ${NEW_KIT.tag} byte-identical for ${want.length - 1}; ${CARD_EXCEPTION.slug} differs only in the machine-check count line and one carried-evals line`,
  };
}

// Every signed record's card with both kits, on a temp worktree of the fixed tree.
export function buildCards(sha = FIXED_TREE) {
  const want = signedRecords(sha);
  const oldCore = coreRoot(OLD_KIT, fetchKit(OLD_KIT));
  const newCore = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const wt = worktree(sha);
  try {
    const cards = new Map();
    for (const slug of want) cards.set(slug, { old: renderCard(oldCore, wt.dir, slug), new: renderCard(newCore, wt.dir, slug) });
    return { cards, want };
  } finally {
    wt.remove();
  }
}

export async function measure() {
  const { cards, want } = buildCards();
  const ex = cards.get(CARD_EXCEPTION.slug);
  if (ex) {
    saveRun(`signed-cards-${CARD_EXCEPTION.slug}-${OLD_KIT.tag}.html`, ex.old.html);
    saveRun(`signed-cards-${CARD_EXCEPTION.slug}-${NEW_KIT.tag}.html`, ex.new.html);
  }
  return judge(cards, want);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
