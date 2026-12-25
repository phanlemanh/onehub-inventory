#!/usr/bin/env bash
# Does chay.sh say it when a part of a measure is red? Every command it calls is replaced by one that does nothing, and then each of
# them is made to fail once: chay.sh has to end with an error every time. Runs no test and needs no database.
# Run by hand after a change of chay.sh; no eval calls it.
set -euo pipefail
cd "$(dirname "$0")/../../.."
CHAY=_acceptance/hop-thu-giao-va-quyen/rang/chay.sh
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/bin" "$tmp/calls"

# One call is one folder, which only one process can make: the parts of song_song count side by side.
cat >"$tmp/bin/npx" <<'SH'
#!/bin/bash
n=1
until mkdir "$CALLS/$n" 2>/dev/null; do n=$((n + 1)); done
[ "$n" != "$RED" ]
SH
chmod +x "$tmp/bin/npx"
for name in node python3 make bash; do cp "$tmp/bin/npx" "$tmp/bin/$name"; done

run() {
  rm -rf "$tmp/calls" && mkdir "$tmp/calls"
  CALLS="$tmp/calls" RED="$2" PATH="$tmp/bin:$PATH" /bin/bash "$CHAY" "$1" >/dev/null 2>&1
}

hidden=0
for id in $(sed -n 's/^  \(E[0-9]*\)) .*/\1/p' "$CHAY") anh anh-mau; do
  run "$id" 0 || { echo "$id: red with nothing red" >&2; hidden=1; }
  calls=$(find "$tmp/calls" -mindepth 1 -maxdepth 1 | wc -l | tr -d ' ')
  [ "$calls" -gt 0 ] || { echo "$id: chay.sh calls nothing for it" >&2; hidden=1; }
  for red in $(seq 1 "$calls"); do
    if run "$id" "$red"; then
      echo "$id: call $red of $calls failed and chay.sh ended with 0" >&2
      hidden=1
    fi
  done
  echo "$id: $calls calls, each of them red once"
done
exit "$hidden"
