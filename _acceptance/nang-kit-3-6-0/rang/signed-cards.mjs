// AC-7: on the merge-base with origin/main, worked out when the measure runs, the Evidence-gate card of every signed record
// (signed-off or machine-cleared) is rendered by gate-card.js of kit v3.5.0 and of v3.6.0, and every card is
// byte-identical between the two kits: the verdict and every line a signer read stay as they were. gate-card.js of
// v3.6.0 loads scripts/doc-ci-trang-thai.cjs; with feature_loop.suites_from_ci absent it adds no byte, and its new stop
// «chờ lượt CI» (exit 2) is only for a record still implemented or verified. Measured 2026-12-06 on 9142054e: 123
// signed records, 123 cards byte-identical, so this round pins no list of cards allowed to differ.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { cli, coreRoot, fetchKit, git, mergeBase, repoRoot, saveRun, short, worktree } from "./kit.mjs";
import { NEW_KIT, OLD_KIT, SIGNED_STATES } from "./matrix.mjs";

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

// cards: Map slug -> {old: {status, html}, new: {status, html}}; want: the slugs counted from git; sha: the tree measured.
export function judge(cards, want, sha = mergeBase(repoRoot())) {
  if (want.length === 0) return { ok: false, line: `signed-cards: no signed record at ${short(sha)} (merge-base), want at least 1` };
  if (cards.size !== want.length) return { ok: false, line: `signed-cards: built ${cards.size} cards, want ${want.length}` };
  for (const slug of want) {
    const c = cards.get(slug);
    if (!c) return { ok: false, line: `signed-cards: no card for ${slug}` };
    for (const [tag, r] of [
      [OLD_KIT.tag, c.old],
      [NEW_KIT.tag, c.new],
    ])
      if (r.status !== 0 || !r.html) return { ok: false, line: `signed-cards: card of ${slug} did not render with kit ${tag} (exit ${r.status})` };
    if (c.old.html !== c.new.html) return { ok: false, line: `signed-cards: card of ${slug} differs between kits` };
  }
  return {
    ok: true,
    line: `signed-cards: ${want.length} records signed-off or machine-cleared at ${short(sha)} (merge-base); gate cards of kit ${OLD_KIT.tag} and ${NEW_KIT.tag} byte-identical for all ${want.length}`,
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
