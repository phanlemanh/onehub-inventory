#!/usr/bin/env bash
# E16 of the record nap-tep-boi-canh-va-bo-sung: every import and project test of tests/ and tests/db that was on BASE
# still runs and is green, with no fewer cases than its file wrote on BASE (a loop runs more, a case left out or skipped
# runs less). The browser tests of BASE are not here: the round runs all of them with `make e2e`.
# Usage: bash bai-cu.sh <base commit> [<one of these tests> …]   (no name: all of them). Exit 0 green, 1 red, 2 cannot run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
BASE=${1:?bai-cu: one base commit}
shift
git cat-file -e "$BASE^{commit}" 2>/dev/null || { echo "bai-cu: base $BASE is not in this clone" >&2; exit 2; }

OUT=$(mktemp -d "${TMPDIR:-/tmp}/nt-d-bai-cu.XXXXXX")
trap 'find "$OUT" -type f -delete; rmdir "$OUT"' EXIT
git ls-tree -r --name-only "$BASE" -- tests |
  grep -E '^tests/(db/)?(nhap-|nap-tep-|ghep-cot-|du-an-cho-|ten-du-an-|can-cho-)[^/]*\.test\.tsx?$' >"$OUT/files"
if [ $# -gt 0 ]; then
  for f in "$@"; do grep -Fx "$f" "$OUT/files" || { echo "bai-cu: not an old test: $f" >&2; exit 2; }; done >"$OUT/some"
  mv "$OUT/some" "$OUT/files"
fi
[ -s "$OUT/files" ] || { echo "bai-cu: the base has none of these tests" >&2; exit 2; }

red=0
unit=() db=()
while IFS= read -r f; do
  [ -f "$f" ] || { echo "old test removed: $f"; red=1; continue; }
  case "$f" in tests/db/*) db+=("$f") ;; *) unit+=("$f") ;; esac
done <"$OUT/files"
export NO_COLOR=1
[ ${#unit[@]} -eq 0 ] || npx vitest run "${unit[@]}" --coverage.enabled=false --reporter=default --reporter=json \
  --outputFile.json="$OUT/unit.json" || red=1
[ ${#db[@]} -eq 0 ] || npx vitest run -c vitest.db.config.ts "${db[@]}" --reporter=default --reporter=json \
  --outputFile.json="$OUT/db.json" || red=1

python3 - "$BASE" "$OUT" <<'PY' || red=1
import json, pathlib, re, subprocess, sys
base, out = sys.argv[1], pathlib.Path(sys.argv[2])
root = pathlib.Path.cwd().resolve()
ran = {}
for part in ("unit", "db"):
    if not (out / f"{part}.json").exists():
        continue
    for f in json.loads((out / f"{part}.json").read_text())["testResults"]:
        name = str(pathlib.Path(f["name"]).resolve().relative_to(root))
        ran[name] = sum(t["status"] == "passed" for t in f["assertionResults"])
case = re.compile(r"^\s*(?:it|test)(?:\.each\b.*)?\(", re.M)
short = total = wanted = 0
for name in (out / "files").read_text().split():
    text = subprocess.run(["git", "show", f"{base}:{name}"], capture_output=True, text=True, check=True).stdout
    want, got = len(case.findall(text)), ran.get(name, 0)
    wanted += want
    total += got
    if got < want:
        short = 1
        print(f"old tests ran {got}, expected at least {want}: {name}")
print(f"bai-cu: {total} old cases green, {wanted} written on {base[:9]}")
sys.exit(short)
PY
exit $red
