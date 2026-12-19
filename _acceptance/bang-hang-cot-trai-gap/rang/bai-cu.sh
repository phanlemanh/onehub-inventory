#!/usr/bin/env bash
# E8 of row BH-1: each old test file this branch changed keeps every case and every expectation it had at the point the
# branch left main. Prints one line per changed file, «old test <file>: cases <n>/<m>, expects <k>/<l>» (now/base).
# Exit 0 green, 1 red naming the file, 2 cannot run.
set -euo pipefail
cd "$(dirname "$0")/../../.."

base=$(git merge-base HEAD origin/main) || { echo "bai-cu: no merge base with origin/main" >&2; exit 2; }
OLD=(tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts tests/e2e/app-shell.spec.ts tests/e2e-db/dia-ly.spec.ts
  tests/cot-thu-hai-chi-noi-chon.test.tsx tests/dia-ly.test.tsx src/modules/listings/ui/geo-tree.test.ts)
cases() { grep -cE '(^|[^.A-Za-z_])(test|it|describe)(\.(describe|skip|only))?\(' || true; }
expects() { grep -cE '(^|[^A-Za-z_])expect(\.poll)?\(' || true; }
red=0
for f in "${OLD[@]}"; do
  git cat-file -e "$base:$f" 2>/dev/null || { echo "bai-cu: $f not on main" >&2; exit 2; }
  git diff --quiet "$base" -- "$f" && continue
  m=$(git show "$base:$f" | cases); n=$(cases < "$f")
  l=$(git show "$base:$f" | expects); k=$(expects < "$f")
  echo "old test $f: cases $n/$m, expects $k/$l"
  if [ "$n" -lt "$m" ]; then echo "old test $f lost cases" >&2; red=1; fi
  if [ "$k" -lt "$l" ]; then echo "old test $f lost expects" >&2; red=1; fi
done
exit $red
