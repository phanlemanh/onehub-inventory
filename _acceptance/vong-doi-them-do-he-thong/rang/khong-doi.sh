#!/usr/bin/env bash
# AC-5 of vong-doi-them-do-he-thong (row 1x): the lifecycle blocks that already exist do not change.
# Runs the lifecycle tool of the branch base and the tool of this tree with --json on this same tree and compares the
# tables: screens equal, entities equal except the one added key FeeScheduleVersion, no errors in either; the only file
# changed under ontology/entities/ since the base is FeeScheduleVersion.yaml. Then breaks a copy of the new tool (it
# drops Member from its table) and requires the comparison to fail with the pinned line «khoi cu doi: Member».
# The base is the first argument, a commit fixed in evals.yaml (main before row 1x's change), so the measure does not move
# once the branch is merged. Reads files only; writes into one temporary folder it removes.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$ROOT"
BASE="${1:?usage: khong-doi.sh <base commit>}"
git cat-file -e "$BASE^{commit}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$TMP/old" "$TMP/broken"
git archive "$BASE" tools | tar -x -C "$TMP/old"
cp -R "$ROOT/tools" "$TMP/broken/"
python3 - "$TMP/broken/tools/coverage_matrix/lifecycle.py" <<'PY'
import sys
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
marker = "entities[name] = {"
assert marker in s, "khong-doi: khong tim thay cho pha trong cong cu moi"
s = s.replace(marker, 'if name == "Member":\n                continue\n            ' + marker, 1)
open(p, "w", encoding="utf-8").write(s)
PY

python3 "$TMP/old/tools/coverage_matrix/lifecycle.py" --root "$ROOT" --json > "$TMP/old.json"
python3 "$ROOT/tools/coverage_matrix/lifecycle.py" --root "$ROOT" --json > "$TMP/new.json"
python3 "$TMP/broken/tools/coverage_matrix/lifecycle.py" --root "$ROOT" --json > "$TMP/broken.json"

compare() {
  python3 - "$1" "$2" <<'PY'
import json, sys
old = json.load(open(sys.argv[1], encoding="utf-8"))
new = json.load(open(sys.argv[2], encoding="utf-8"))
bad = []
for sid in sorted(set(old["screens"]) | set(new["screens"])):
    if old["screens"].get(sid) != new["screens"].get(sid):
        bad.append(f"man doi: {sid}")
for name in sorted(old["entities"]):
    if old["entities"][name] != new["entities"].get(name):
        bad.append(f"khoi cu doi: {name}")
added = sorted(set(new["entities"]) - set(old["entities"]))
if added != ["FeeScheduleVersion"]:
    bad.append(f"thuc the them la {added}, can ['FeeScheduleVersion']")
for side, doc in (("cu", old), ("moi", new)):
    for e in doc["errors"]:
        bad.append(f"loi ban {side}: {e}")
for line in bad:
    print(line)
if bad:
    sys.exit(1)
print(f"khong-doi: giong ({len(old['entities'])} thuc the cu, them FeeScheduleVersion)")
PY
}

compare "$TMP/old.json" "$TMP/new.json"

changed="$(git diff --name-only "$BASE" -- ontology/entities/)"
if [ "$changed" != "ontology/entities/FeeScheduleVersion.yaml" ]; then
  echo "khong-doi: tep mo hinh doi ngoai FeeScheduleVersion.yaml: ${changed:-<khong tep nao>}"
  exit 1
fi

set +e
out="$(compare "$TMP/old.json" "$TMP/broken.json")"
code=$?
set -e
if [ "$code" -eq 0 ] || ! grep -qx "khoi cu doi: Member" <<<"$out"; then
  echo "khong-doi: luot pha khong do dung cau (ma $code):"
  echo "$out"
  exit 1
fi
echo "khong-doi: pha do dung cau"
