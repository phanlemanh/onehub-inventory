#!/usr/bin/env bash
# E6 of row BH-3: each old test file this branch changed keeps every case and every expectation it had where the branch
# left main, and its change touches selector strings only. Prints, per changed file,
# «old test <file>: cases <n>/<m>, expects <k>/<l>, lines not selectors <x>» (now/base).
# Exit 0 green, 1 red naming the file, 2 cannot run.
set -euo pipefail
cd "$(dirname "$0")/../../.."

base=$(git merge-base HEAD origin/main) || { echo "bai-cu: no merge base with origin/main" >&2; exit 2; }
OLD=(tests/cot-thu-hai-chi-noi-chon.test.tsx tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts tests/e2e/app-shell.spec.ts
  tests/e2e-db/khuon-tao-moi.spec.ts tests/e2e-db/mot-cho-cai-dat.spec.ts tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts
  tests/e2e-db/dia-ly.spec.ts tests/dia-ly.test.tsx)
cases() { grep -cE '(^|[^.A-Za-z_])(test|it|describe)(\.(describe|skip|only))?\(' || true; }
expects() { grep -cE '(^|[^A-Za-z_])expect(\.poll)?\(' || true; }
# The lines a change adds or takes away once every string holding a selector («[data-…]», «nav:has(…)») is blanked:
# a change of selectors only leaves none.
not_selectors() {
  git diff -U0 "$base" -- "$1" | grep -E '^[-+][^-+]' | python3 -c '
import re, sys
from collections import Counter
sel = re.compile(r"""(["\x27`])(?:(?!\1).)*(\[data-|:has\()(?:(?!\1).)*\1""")
seen = Counter()
for line in sys.stdin:
    sign, text = line[0], sel.sub("SEL", line[1:]).strip()
    seen[text] += 1 if sign == "+" else -1
print(sum(abs(v) for v in seen.values()))
'
}
red=0
notes=$(sed -n '/^## Notes/,$p' _acceptance/cot-trai-mot-kieu/contract.md)
for f in "${OLD[@]}"; do
  git cat-file -e "$base:$f" 2>/dev/null || { echo "bai-cu: $f not on main" >&2; exit 2; }
  git diff --quiet "$base" -- "$f" && continue
  m=$(git show "$base:$f" | cases); n=$(cases < "$f")
  l=$(git show "$base:$f" | expects); k=$(expects < "$f")
  x=$(not_selectors "$f")
  echo "old test $f: cases $n/$m, expects $k/$l, lines not selectors $x"
  if [ "$n" -lt "$m" ]; then echo "old test $f lost cases" >&2; red=1; fi
  if [ "$k" -lt "$l" ]; then echo "old test $f lost expects" >&2; red=1; fi
  if [ "$x" -ne 0 ]; then echo "old test $f changed more than selectors" >&2; red=1; fi
  if ! grep -qF "$f" <<<"$notes"; then echo "old test $f has no line in the contract's Notes" >&2; red=1; fi
done
exit $red
