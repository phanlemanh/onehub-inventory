#!/usr/bin/env bash
# khong-doi.sh <base> <list of files>: no file of the list was changed by this row since the base. Three ways are asked: the working
# tree, the row's own history, and the settling of a conflict in a merge. What main itself changed comes in with a merge and is not
# the row's. Tried both ways by khong-doi-thu.mjs.
set -euo pipefail
base="$1" list="$2"
said() {
  echo "an older test was changed by this row, $1" >&2
  exit 1
}
[ -s "$list" ] || { echo "the list of older tests is empty" >&2; exit 2; }
git merge-base --is-ancestor "$base" HEAD || { echo "$base is not behind this tree" >&2; exit 2; }

tree="$(xargs git diff --name-only HEAD -- <"$list")"
[ "$tree" = "" ] || said "in the working tree: $tree"
own="$(xargs git log --first-parent --no-merges --format='%h %s' "$base..HEAD" -- <"$list")"
[ "$own" = "" ] || said "in its own history: $own"
settled="$(xargs git log --first-parent --merges --remerge-diff --format='' "$base..HEAD" -- <"$list")"
[ "$settled" = "" ] || said "while a merge was settled: $settled"
echo "no older test was changed by this row: $(grep -c . "$list") files"
