// AC-7: on the merge-base with origin/main, worked out when the measure runs, the Evidence-gate card of every signed record
// (signed-off or machine-cleared) is rendered by gate-card.js of kit v3.7.0 and of v3.9.0. A card is byte-identical
// between the two kits, or it is pinned in CARDS_ALLOWED_DIFF and differs only by the new blocks pinned for it (and, for
// «bang-dieu-kien», by the v3.7.0 line that block takes over): the verdict and every other line a signer read stay as
// they were. Counted 2026-12-16 on 83c53424: 178 signed records, 12 pinned.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { cli, coreRoot, fetchKit, git, mergeBase, repoRoot, saveRun, short, worktree } from "./kit.mjs";
import { CARDS_ALLOWED_DIFF, CARRY_LINE, NEW_KIT, OLD_KIT, SIGNED_STATES } from "./matrix.mjs";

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

// A v3.9.0 block is one line of the card: `<div data-khoi="<name>">…` up to the line's end.
const blockLine = (name) => new RegExp(`^<div data-khoi="${name}">.*\\n`, "m");

// null when the pinned card differs only as allowed, else the red line.
export function allowedDiff(slug, oldHtml, newHtml, allowed = CARDS_ALLOWED_DIFF) {
  const blocks = allowed[slug];
  if (!blocks) return `signed-cards: card of ${slug} differs between kits`;
  let n = newHtml;
  let o = oldHtml;
  for (const b of blocks) {
    if (!blockLine(b).test(n)) return `signed-cards: card of ${slug} under ${NEW_KIT.tag} has no block ${b}, pinned as allowed to differ`;
    n = n.replace(blockLine(b), "");
    if (b === "bang-dieu-kien") o = o.replace(CARRY_LINE, "");
  }
  return o === n ? null : `signed-cards: card of ${slug} differs between kits outside the blocks ${blocks.join(", ")}`;
}

// gate-card.js asks the record scanner with a time limit (~27 s for 178 records); under a loaded machine the scan of one
// card runs out and that card prints another flag (seen once on 16/12: upgrade-design-assembly-0-112-0, identical on four
// renders when idle). Both kits read the same variable, so the cards are rendered with one wide limit for both.
export const SCAN_LIMIT_MS = "600000";

export function renderCard(core, dir, slug) {
  const r = spawnSync(process.execPath, [join(core, "scripts/gate-card.js"), "--root", dir, "--slug", slug, "--gate", "2"], {
    cwd: dir,
    env: { ...process.env, ACCEPTANCE_SCAN_TIMEOUT_MS: SCAN_LIMIT_MS },
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: r.status, html: r.stdout ?? "" };
}

// cards: Map slug -> {old: {status, html}, new: {status, html}}; want: the slugs counted from git; sha: the tree measured.
export function judge(cards, want, sha = mergeBase(repoRoot()), allowed = CARDS_ALLOWED_DIFF) {
  if (want.length === 0) return { ok: false, line: `signed-cards: no signed record at ${short(sha)} (merge-base), want at least 1` };
  if (cards.size !== want.length) return { ok: false, line: `signed-cards: built ${cards.size} cards, want ${want.length}` };
  for (const slug of Object.keys(allowed))
    if (!want.includes(slug)) return { ok: false, line: `signed-cards: ${slug} is pinned as allowed to differ but is not a signed record at ${short(sha)}` };
  const byBlock = {};
  for (const slug of want) {
    const c = cards.get(slug);
    if (!c) return { ok: false, line: `signed-cards: no card for ${slug}` };
    for (const [tag, r] of [
      [OLD_KIT.tag, c.old],
      [NEW_KIT.tag, c.new],
    ])
      if (r.status !== 0 || !r.html) return { ok: false, line: `signed-cards: card of ${slug} did not render with kit ${tag} (exit ${r.status})` };
    if (c.old.html === c.new.html) {
      if (allowed[slug]) return { ok: false, line: `signed-cards: card of ${slug} is pinned as allowed to differ but is byte-identical` };
      continue;
    }
    const red = allowedDiff(slug, c.old.html, c.new.html, allowed);
    if (red) return { ok: false, line: red };
    for (const b of allowed[slug]) byBlock[b] = (byBlock[b] ?? 0) + 1;
  }
  const pinned = Object.keys(allowed).length;
  const blocks = Object.entries(byBlock)
    .sort()
    .map(([b, k]) => `${b} ${k}`)
    .join(", ");
  return {
    ok: true,
    line: `signed-cards: ${want.length} records signed-off or machine-cleared at ${short(sha)} (merge-base); gate cards of kit ${OLD_KIT.tag} and ${NEW_KIT.tag} byte-identical for ${want.length - pinned}, and for the ${pinned} pinned identical outside the new blocks (${blocks})`,
  };
}

// Every signed record's card with both kits, on a temp worktree of the merge-base.
export function buildCards(sha = mergeBase(repoRoot())) {
  const want = signedRecords(sha);
  const oldCore = coreRoot(OLD_KIT, fetchKit(OLD_KIT));
  const newCore = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const wt = worktree(sha);
  try {
    const cards = new Map();
    for (const slug of want) cards.set(slug, { old: renderCard(oldCore, wt.dir, slug), new: renderCard(newCore, wt.dir, slug) });
    return { cards, want, sha };
  } finally {
    wt.remove();
  }
}

export async function measure() {
  const { cards, want, sha } = buildCards();
  const ex = cards.get(want[0]);
  if (ex) {
    saveRun(`signed-cards-${want[0]}-${OLD_KIT.tag}.html`, ex.old.html);
    saveRun(`signed-cards-${want[0]}-${NEW_KIT.tag}.html`, ex.new.html);
  }
  return judge(cards, want, sha);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
