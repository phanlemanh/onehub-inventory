#!/usr/bin/env bash
# «No old case is dropped or has its expectation changed» of E3 (row BH-2, copied from row NT-G): against the point where this branch
# left main, a test file that was already there may only gain lines. Exit 0 green, 1 red with the file named, 2 cannot run.
# Usage: bash bai-cu-chi-them.sh <pathspec>...
set -euo pipefail

[ "$#" -gt 0 ] || { echo "bai-cu: no path given" >&2; exit 2; }
base=$(git merge-base HEAD origin/main) || { echo "bai-cu: no merge base with origin/main" >&2; exit 2; }
old=$(git ls-tree -r --name-only "$base" | wc -l)
[ "$old" -gt 0 ] || { echo "bai-cu: the base tree is empty" >&2; exit 2; }

# The working tree is compared, so an edit not committed yet counts too. A file removed or renamed shows as lines lost.
lost=$(git diff --numstat --no-renames "$base" -- "$@" | awk -F'\t' '$2 != "0" { print "old test lost lines: " $3 " (" $2 ")" }')
seen=$(git ls-files -- "$@" | wc -l | tr -d ' ')
[ "$seen" -gt 0 ] || { echo "bai-cu: the paths match no file" >&2; exit 2; }
if [ -n "$lost" ]; then
  printf '%s\n' "$lost"
  exit 1
fi
echo "bai-cu: $seen file(s), no line lost since ${base:0:9}"
