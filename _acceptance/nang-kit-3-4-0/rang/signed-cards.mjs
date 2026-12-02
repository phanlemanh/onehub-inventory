// AC-7: on the fixed tree (origin/main when the contract was written), the Evidence-gate card of every signed record
// (signed-off or machine-cleared) is rendered by gate-card.js of kit v3.3.0 and of v3.4.0. Every card is byte-identical
// between the two kits except the records with ui-check frames pinned in the matrix (CARD_FRAMES), whose card may
// differ only by one added «Khung ảnh ui-check — …» line (AN1 of the kit): no line of the old card changes or goes, so
// the verdict and every line a signer read stay as they were.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { cli, coreRoot, fetchKit, git, repoRoot, saveRun, short, worktree } from "./kit.mjs";
import { CARD_FRAMES, FIXED_TREE, FRAME_LINE_PREFIX, NEW_KIT, OLD_KIT, SIGNED_STATES } from "./matrix.mjs";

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

// true when the new text card is exactly the old one plus one line that starts with FRAME_LINE_PREFIX, added once:
// every old line is kept, in order, and nothing else is added.
export function onlyFrameLine(oldHtml, newHtml) {
  const a = cardText(oldHtml);
  const b = cardText(newHtml);
  if (a.some((l) => l.startsWith(FRAME_LINE_PREFIX))) return false;
  const added = b.filter((l) => l.startsWith(FRAME_LINE_PREFIX));
  if (added.length !== 1) return false;
  const rest = b.filter((l) => !l.startsWith(FRAME_LINE_PREFIX));
  return rest.length === a.length && rest.every((l, i) => l === a[i]);
}

// cards: Map slug -> {old: {status, html}, new: {status, html}}; want: the slugs counted from git.
export function judge(cards, want, framedFromTree = null) {
  if (framedFromTree && framedFromTree.join(",") !== [...CARD_FRAMES].sort().join(",")) {
    const miss = framedFromTree.filter((s) => !CARD_FRAMES.includes(s));
    const extra = CARD_FRAMES.filter((s) => !framedFromTree.includes(s));
    return { ok: false, line: `signed-cards: records with ui-check frames on the tree differ from CARD_FRAMES (missing: ${miss.join(",") || "-"}; extra: ${extra.join(",") || "-"})` };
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
    const framed = CARD_FRAMES.includes(slug);
    if (c.old.html === c.new.html) {
      if (framed) return { ok: false, line: `signed-cards: card of ${slug} has no ui-check frame line under ${NEW_KIT.tag}` };
      continue;
    }
    if (!framed) return { ok: false, line: `signed-cards: card of ${slug} differs between kits` };
    if (!onlyFrameLine(c.old.html, c.new.html))
      return { ok: false, line: `signed-cards: ${slug} differs beyond the one ui-check frame line` };
    changed += 1;
  }
  const notSigned = CARD_FRAMES.find((s) => !want.includes(s));
  if (notSigned) return { ok: false, line: `signed-cards: ${notSigned} is not signed at ${short(FIXED_TREE)}` };
  return {
    ok: true,
    line: `signed-cards: ${want.length} records signed-off or machine-cleared at ${short(FIXED_TREE)}; gate cards of kit ${OLD_KIT.tag} and ${NEW_KIT.tag} byte-identical for ${want.length - changed}; ${changed} records with ui-check frames differ only by one added «Khung ảnh ui-check» line`,
  };
}

// Records with a ui-check frame, read from git and not from the card: an eval of evals.yaml with `executor: ui-check`
// whose LAST `- eval: <id>` block of evidence-report.md has `exit_code: 0` and a `screenshot:` value, and which has at
// least one frame — the screenshot itself when it names a non-empty image directly under the record's evidence/, or any
// non-empty image directly under evidence/ named `<id>-…`, `<id>_…` or `<id>.…`. This restates the frame rule of the
// kit (gate-card.js uiKhaiAnh + anh-ho-so.cjs khungAnh, read 2026-12-02) so the pinned list is checked against the tree.
export function framedRecords(slugs, sha, root = repoRoot()) {
  const IMG = /\.(png|jpe?g|gif|webp)$/i;
  const show = (p) => {
    try {
      return git(root, "show", `${sha}:${p}`);
    } catch {
      return "";
    }
  };
  const framed = [];
  for (const slug of slugs) {
    const dir = `_acceptance/${slug}`;
    const ui = [...show(`${dir}/evals.yaml`).matchAll(/- id: (\S+)\n(?:\s{4}.*\n)*?\s{4}executor: ui-check\b/g)].map((m) => m[1]);
    if (!ui.length) continue;
    const files = new Map(
      git(root, "ls-tree", "-l", sha, "--", `${dir}/evidence/`)
        .split("\n")
        .filter(Boolean)
        .map((l) => {
          const [meta, path] = l.split("\t");
          return [path.slice(dir.length + "/evidence/".length), Number(meta.trim().split(/\s+/)[3])];
        })
        .filter(([name, size]) => !name.includes("/") && IMG.test(name) && size > 0),
    );
    const last = new Map();
    let cur = null;
    for (const line of show(`${dir}/evidence-report.md`).split("\n")) {
      const m = line.match(/^- eval: ([^\s·]+)/);
      if (m) {
        cur = { id: m[1], exit: null, shot: "" };
        last.set(cur.id, cur);
        continue;
      }
      if (/^#/.test(line)) cur = null;
      if (!cur) continue;
      const ex = line.match(/^\s+exit_code:\s*(\S+)/);
      if (ex) cur.exit = ex[1].replace(/^["']|["']$/g, "");
      const sh = line.match(/^\s+screenshot:\s*(.*)$/);
      if (sh) cur.shot = sh[1].replace(/\s+#.*$/, "").replace(/^["'`]|["'`]$/g, "").trim();
    }
    const has = ui.some((id) => {
      const b = last.get(id);
      if (!b || b.exit !== "0" || !b.shot) return false;
      const name = b.shot.replace(/^\.\//, "").replace(/^evidence\//, "");
      if (files.has(name)) return true;
      const stem = id.replace(/[^\w]/g, "");
      return [...files.keys()].some((f) => new RegExp(`^${stem}[-_.]`, "i").test(f));
    });
    if (has) framed.push(slug);
  }
  return framed.sort();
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
    return { cards, want, framed: framedRecords(want, sha) };
  } finally {
    wt.remove();
  }
}

export async function measure() {
  const { cards, want, framed } = buildCards();
  const ex = cards.get(CARD_FRAMES[0]);
  if (ex) {
    saveRun(`signed-cards-${CARD_FRAMES[0]}-${OLD_KIT.tag}.html`, ex.old.html);
    saveRun(`signed-cards-${CARD_FRAMES[0]}-${NEW_KIT.tag}.html`, ex.new.html);
  }
  return judge(cards, want, framed);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
