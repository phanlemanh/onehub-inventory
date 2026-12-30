#!/usr/bin/env bash
# Whose frames are these? E9U is judged by looking at frames taken before the round (chay.sh anh), so the folder has to say of
# which version of the product they are, and that none is missing.
#   bash …/rang/kiem-anh.sh don     before they are taken: the old ones go, and the word on them
#   bash …/rang/kiem-anh.sh dong    after a green run: all of anh.txt are there, and ban.txt says of what they are
#   bash …/rang/kiem-anh.sh xem     before they are judged: they are whole, and of the version that is checked out
# THE_CAN_ANH names another folder. Exit: 0, or 1 with the reason; 2 for a call that measures nothing.
set -uo pipefail
cd "$(dirname "$0")/../../.." || exit 2
RANG=_acceptance/the-can-va-anh-chu-gui/rang
DIR=${THE_CAN_ANH:-.acceptance-runs/the-can-va-anh-chu-gui/e9u}
BAN=$DIR/ban.txt

no() { echo "FRAMES NOT JUDGED: $*" >&2; exit 1; }

# Every frame of the list, and none of them empty.
whole() {
  local name wanted=0 missing=0
  while IFS= read -r name; do
    [ "$name" ] || continue
    wanted=$((wanted + 1))
    [ -s "$DIR/$name" ] || { echo "no frame: $name" >&2; missing=$((missing + 1)); }
  done <"$RANG/anh.txt"
  [ "$wanted" -gt 0 ] || no "anh.txt names none"
  [ "$missing" -eq 0 ] || no "$missing of $wanted are missing"
}

case "${1:-}" in
  don)
    mkdir -p "$DIR" || exit 1
    find "$DIR" -maxdepth 1 -type f \( -name '*.png' -o -name ban.txt \) -delete
    ;;
  dong)
    whole
    { git rev-parse HEAD && git status --porcelain; } >"$BAN" || no "git does not say which version this is"
    ;;
  xem)
    [ -s "$BAN" ] || no "nobody wrote down which version they are of"
    [ "$(head -1 "$BAN")" = "$(git rev-parse HEAD)" ] || no "they are of another version, $(head -1 "$BAN")"
    [ "$(wc -l <"$BAN")" -eq 1 ] || no "they were taken with changes that are in no version"
    whole
    echo "frames of $(head -1 "$BAN"), none missing"
    ;;
  *) echo "usage: kiem-anh.sh don | dong | xem" >&2; exit 2 ;;
esac
