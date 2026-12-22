#!/usr/bin/env bash
# Break tests of cho-ngan-mo-xong-that: each lot takes one condition of the new waits away (the
# first takes the whole end state away), runs only the cases aimed at
# it at the four sizes, and restores settle.ts. A lot passes when every run of every aimed case is red with that case's
# own message (pha-doc.mjs). Run from the repository root, on a mini slot.
set -uo pipefail
RANG="$(cd "$(dirname "$0")" && pwd)"
cd "$RANG/../../.."
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY=
F=tools/e2e_templates/settle.ts
SPEC=tests/e2e/settle.spec.ts
git diff --quiet HEAD -- "$F" || { echo "pha: $F has uncommitted changes" >&2; exit 9; }
OUT=.acceptance-runs/cho-ngan-mo-xong-that/pha
mkdir -p "$OUT"
GOC="$OUT/settle.goc.ts"
cp "$F" "$GOC"
restore() { cp "$GOC" "$F"; }
trap restore EXIT

edit() { # reads F, applies one replacement, fails if the text is gone
  node -e '
    const fs = require("fs"); const [f, from, to] = process.argv.slice(1);
    const s = fs.readFileSync(f, "utf8");
    if (s.split(from).length !== 2) { console.error("pha: text not found once: " + from.slice(0, 60)); process.exit(9); }
    fs.writeFileSync(f, s.replace(from, () => to));
  ' "$F" "$1" "$2"
}

ok=0
lot() { # name, then one «title=>message» for each aimed case
  local name=$1 grep="" aim
  shift
  for aim in "$@"; do grep="$grep|${aim%%=>*}"; done
  rm -f "$OUT/$name.json" # a run that dies early must not pass on an older report
  PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/$name.json" npx playwright test "$SPEC" --reporter=json \
    --grep "(${grep#|})( @cho)?\$" >/dev/null 2>"$OUT/$name.err"
  if said=$(node "$RANG/pha-doc.mjs" "$OUT/$name.json" 4 "$@"); then echo "lo $name DAT: $said"
  else echo "lo $name HONG: $said"; ok=1; fi
  restore
}

edit 'const still =
          !moving(el) &&
          !moving(document.querySelector(overlayAt)) &&
          getComputedStyle(el).opacity === "1" &&
          document.getAnimations().every((a) => a.playState !== "running");' \
  'const still = document.getAnimations().every((a) => a.playState !== "running");' || exit 9
edit 'held.choKhung >= 2;' 'held.choKhung >= 1;' || exit 9
lot trang-thai-cuoi "ngan mo khi khung tre=>ngan chua mo xong" "ngan truot vao muon=>ngan chua mo xong"

edit '      () => document.documentElement?.hasAttribute("data-hydrated") === true,' '      () => true,' || exit 9
lot cho-hydrate "ngan truoc hydrate=>ngan khong mo|bam truoc hydrate"

edit '() => document.documentElement?.hasAttribute' '() => document.documentElement.hasAttribute' || exit 9
lot chua-co-trang "ngan khi chua co trang=>ngan khong mo"

edit '    if ((await sheet.count()) === 0) await button.click({ timeout: SETTLE_MS });' \
  '    for (let i = 0; i < 3 && !(await sheet.first().isVisible()); i++) {
      await button.click({ timeout: SETTLE_MS });
      await page.waitForTimeout(2000);
    }' || exit 9
lot mot-lan-bam "ngan bam tre=>ngan bi dong lai"

edit '        holders.every(' '        ([] as Element[]).every(' || exit 9
lot phan-tu-cha "bang trong toast=>toast chua hien xong"

edit '    while (!(await settledOrGone(locator, until)));' '    void until;' || exit 9
lot bang-cho-dung "bang chua dung=>Received: +null" "bang chay muon=>bang chua chay xong"

edit '      if (!el.isConnected) return "gone";' '' || exit 9
lot bang-bi-thay "bang bi thay giua chung=>bang thay roi ma ham cho khong thay"
edit 'throw new Error("ngan khong mo")' 'throw new Error("khong mo")' || exit 9
edit 'throw new Error("ngan chua dung")' 'throw new Error("chua dung")' || exit 9
lot chuoi-nem "ngan khong mo=>Received: +\"khong mo\"" "ngan chua dung=>Received: +\"chua dung\""
exit $ok
