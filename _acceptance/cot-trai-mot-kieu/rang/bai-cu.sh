#!/usr/bin/env bash
# E6 of row BH-3: each old test file this branch changed keeps every case and every expectation it had where the branch
# left main, and its change touches selector strings only. Prints, per changed file,
# «old test <file>: cases <n>/<m>, expects <k>/<l>, lines not selectors <x>» (now/base).
# Exit 0 green, 1 red naming the file, 2 cannot run.
set -euo pipefail
cd "$(dirname "$0")/../../.."

# The fixed point of chay.sh: the main this branch last merged, the merge-base the signed eval names; written, not worked
# out, since a merge-base would move onto this branch once it merges. A merge of a newer main moves both in its commit.
base="${BH3_BASE:-bc32c803dd68b7bb87061091ab70bc6a75232682}"
git cat-file -e "$base^{commit}" 2>/dev/null || { echo "bai-cu: base $base is not in this clone" >&2; exit 2; }
OLD=(tests/cot-thu-hai-chi-noi-chon.test.tsx tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts tests/e2e/app-shell.spec.ts
  tests/e2e-db/khuon-tao-moi.spec.ts tests/e2e-db/mot-cho-cai-dat.spec.ts tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts
  tests/e2e-db/dia-ly.spec.ts tests/dia-ly.test.tsx)
cases() { grep -cE '(^|[^.A-Za-z_])(test|it|describe)(\.(describe|skip|only))?\(' || true; }
expects() { grep -cE '(^|[^A-Za-z_])expect(\.poll)?\(' || true; }
# The lines a change adds or takes away once every string holding a selector («[data-…]», «nav:has(…)») is blanked:
# a change of selectors only leaves none. The formatter may wrap a longer selector over lines: when what was taken away
# and what was added read the same with spaces and a trailing comma dropped, nothing but selectors changed.
not_selectors() {
  git diff -U0 "$base" -- "$1" | grep -E '^[-+][^-+]' | python3 -c '
import re, sys
from collections import Counter
sel = re.compile(r"""(["\x27`])(?:(?!\1).)*(\[data-|:has\()(?:(?!\1).)*\1""")
seen = Counter()
side = {"+": [], "-": []}
for line in sys.stdin:
    sign, text = line[0], sel.sub("SEL", line[1:]).strip()
    seen[text] += 1 if sign == "+" else -1
    side[sign].append(text)
flat = lambda texts: re.sub(r",\)", ")", re.sub(r"\s+", "", "".join(texts)))
print(0 if flat(side["+"]) == flat(side["-"]) else sum(abs(v) for v in seen.values()))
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
