// AC-7: on the fixed tree (origin/main when the contract was written), the Evidence-gate card of every signed record
// (signed-off or machine-cleared) is rendered by gate-card.js of kit v3.4.0 and of v3.5.0. Every card is byte-identical
// between the two kits except the records pinned in the matrix (CARD_NEN), whose card may differ only by the
// «Nền hạ tầng» block added once (NV2 of the kit: a verified or machine-cleared record whose duong-nen.md is red or still
// measuring): no line of the old card changes or goes, so the verdict and every line a signer read stay as they were.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { cli, coreRoot, fetchKit, git, repoRoot, saveRun, short, worktree } from "./kit.mjs";
import { CARD_NEN, FIXED_TREE, NEN_BLOCK_HEAD, NEN_RED, NEN_STATES, NEW_KIT, OLD_KIT, SIGNED_STATES } from "./matrix.mjs";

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

// true when the new text card is exactly the old one with one contiguous run of lines inserted, the run starting with
// NEN_BLOCK_HEAD and the head appearing nowhere else: every old line is kept, in order, and nothing else is added.
export function onlyNenBlock(oldHtml, newHtml) {
  const a = cardText(oldHtml);
  const b = cardText(newHtml);
  if (a.includes(NEN_BLOCK_HEAD)) return false;
  const heads = b.filter((l) => l === NEN_BLOCK_HEAD).length;
  if (heads !== 1) return false;
  const i = b.indexOf(NEN_BLOCK_HEAD);
  const run = b.length - a.length;
  if (run < 1) return false;
  return a.slice(0, i).every((l, k) => l === b[k]) && a.slice(i).every((l, k) => l === b[i + run + k]);
}

// cards: Map slug -> {old: {status, html}, new: {status, html}}; want: the slugs counted from git.
export function judge(cards, want, nenFromTree = null) {
  if (nenFromTree && nenFromTree.join(",") !== [...CARD_NEN].sort().join(",")) {
    const miss = nenFromTree.filter((s) => !CARD_NEN.includes(s));
    const extra = CARD_NEN.filter((s) => !nenFromTree.includes(s));
    return { ok: false, line: `signed-cards: records with a red base file on the tree differ from CARD_NEN (missing: ${miss.join(",") || "-"}; extra: ${extra.join(",") || "-"})` };
  }
  if (cards.size !== want.length) return { ok: false, line: `signed-cards: built ${cards.size} cards, want ${want.length}` };
  let changed = 0;
  for (const slug of want) {
    const c = cards.get(slug);
    if (!c) return { ok: false, line: `signed-cards: no card for ${slug}` };
    for (const [tag, r] of [
      [OLD_KIT.tag, c.old],
      [NEW_KIT.tag, c.new],
    ])
      if (r.status !== 0 || !r.html) return { ok: false, line: `signed-cards: card of ${slug} did not render with kit ${tag} (exit ${r.status})` };
    const listed = CARD_NEN.includes(slug);
    if (c.old.html === c.new.html) {
      if (listed) return { ok: false, line: `signed-cards: card of ${slug} has no «Nền hạ tầng» block under ${NEW_KIT.tag}` };
      continue;
    }
    if (!listed) return { ok: false, line: `signed-cards: card of ${slug} differs between kits` };
    if (!onlyNenBlock(c.old.html, c.new.html))
      return { ok: false, line: `signed-cards: ${slug} differs beyond the one «Nền hạ tầng» block` };
    changed += 1;
  }
  const notSigned = CARD_NEN.find((s) => !want.includes(s));
  if (notSigned) return { ok: false, line: `signed-cards: ${notSigned} is not signed at ${short(FIXED_TREE)}` };
  return {
    ok: true,
    line: `signed-cards: ${want.length} records signed-off or machine-cleared at ${short(FIXED_TREE)}; gate cards of kit ${OLD_KIT.tag} and ${NEW_KIT.tag} byte-identical for ${want.length - changed}; ${changed} records with a red base file differ only by one added «Nền hạ tầng» block`,
  };
}

// Records whose card shows the «Nền hạ tầng» block under v3.5.0, read from git and not from the card: contract status
// in NEN_STATES and a duong-nen.md whose `nen:` line is in NEN_RED. This restates the rule of the kit (gate-card.js
// NEN_G2 of v3.5.0, read 2026-12-04) so the pinned list is checked against the tree.
export function nenRecords(slugs, sha, root = repoRoot()) {
  const show = (p) => {
    try {
      return git(root, "show", `${sha}:${p}`);
    } catch {
      return "";
    }
  };
  return slugs
    .filter((slug) => {
      const front = show(`_acceptance/${slug}/contract.md`).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
      const status = front.match(/^status:\s*(\S+)/m)?.[1];
      const nen = show(`_acceptance/${slug}/duong-nen.md`).match(/^nen:\s*(\S+)/m)?.[1];
      return NEN_STATES.includes(status) && NEN_RED.includes(nen);
    })
    .sort();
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
    return { cards, want, nen: nenRecords(want, sha) };
  } finally {
    wt.remove();
  }
}

export async function measure() {
  const { cards, want, nen } = buildCards();
  const ex = cards.get(CARD_NEN[0]);
  if (ex) {
    saveRun(`signed-cards-${CARD_NEN[0]}-${OLD_KIT.tag}.html`, ex.old.html);
    saveRun(`signed-cards-${CARD_NEN[0]}-${NEW_KIT.tag}.html`, ex.new.html);
  }
  return judge(cards, want, nen);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
