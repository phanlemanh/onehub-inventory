#!/usr/bin/env bash
# Break tests of cho-ngan-mo-xong-that: each lot puts one or more conditions of the new waits back as they were on
# 51ea28c0a, runs only the cases aimed at them, and restores settle.ts. A lot passes when every aimed case is red with
# its pinned message. Run from the repository root, on a mini slot.
set -uo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY=
F=tools/e2e_templates/settle.ts
SPEC=tests/e2e/settle.spec.ts
restore() { git checkout -q -- "$F"; }
trap restore EXIT

edit() { # node script reads F, applies one replacement, fails if the text is gone
  node -e '
    const fs = require("fs"); const [f, from, to] = process.argv.slice(1);
    const s = fs.readFileSync(f, "utf8");
    if (!s.includes(from)) { console.error("pha: text not found: " + from.slice(0, 60)); process.exit(9); }
    fs.writeFileSync(f, s.replace(from, to));
  ' "$F" "$1" "$2"
}

lot() { # name, grep, pinned messages (regex)
  local out rc
  out=$(npx playwright test "$SPEC" --reporter=list --grep "$2" 2>&1); rc=$?
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E 'passed|failed|✘|✓' | tail -20
  local hits; hits=$(printf '%s\n' "$out" | grep -cE "$3" || true)
  echo "pha $1: ma thoat $rc, $hits dong thong diep ghim"
  [ "$rc" -ne 0 ] && [ "$hits" -gt 0 ]
}

ok=0
# Lot 1 — end state: the sheet's wait back to «nothing running», shown back to the element alone, no hydration wait.
edit 'const still =
          !moving(el) &&
          !moving(document.querySelector(overlayAt)) &&
          getComputedStyle(el).opacity === "1" &&
          document.getAnimations().every((a) => a.playState !== "running");' \
  'const still = document.getAnimations().every((a) => a.playState !== "running");' || exit 9
edit 'held.choKhung >= 2;
      },
      { sheetAt' 'held.choKhung >= 1;
      },
      { sheetAt' || exit 9
edit '          holders.every(' '          ([] as Element[]).every(' || exit 9
edit '    await page.waitForFunction(
      // Right after a navigation commits there may be no <html> yet: a predicate that throws ends the wait at once.
      () => document.documentElement?.hasAttribute("data-hydrated") === true,
      undefined,
      { timeout: SETTLE_MS },
    );' '' || exit 9
lot 1 "(ngan mo khi khung tre|ngan truot vao muon|ngan truoc hydrate|bang trong toast)( |$)" \
  "ngan chua mo xong|toast chua hien xong|bam truoc hydrate|ngan khong mo" || ok=1
restore

# Lot 2 — one press: the old step that pressed again every 2 s while the sheet was not visible.
edit '    if ((await sheet.count()) === 0) await button.click({ timeout: SETTLE_MS });' \
  '    for (let i = 0; i < 3 && !(await sheet.first().isVisible()); i++) {
      await button.click({ timeout: SETTLE_MS });
      await page.waitForTimeout(2000);
    }' || exit 9
lot 2 "ngan bam tre( |$)" "ngan bi dong lai" || ok=1
restore

# Lot 3 — no <html> yet: the hydration wait reads documentElement without «?.», as first written.
edit 'document.documentElement?.hasAttribute("data-hydrated") === true' \
  'document.documentElement.hasAttribute("data-hydrated")' || exit 9
lot 3 "ngan khi chua co trang( |$)" "ngan khong mo" || ok=1
restore
exit $ok
