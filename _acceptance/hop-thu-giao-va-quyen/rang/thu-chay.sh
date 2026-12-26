#!/usr/bin/env bash
# Does chay.sh say it when a part of a measure is red? Every command it calls is replaced by one that does nothing, and then each of
# them is made to fail once: chay.sh has to end with an error every time. Then a test file is taken away, one for each way chay.sh
# starts one, and it has to end with an error as well. Runs no test and needs no database.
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
  CALLS="$tmp/calls" RED="$2" PATH="$tmp/bin:$PATH" /bin/bash "${TREE:-.}/$CHAY" "$1" >/dev/null 2>&1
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

# In a copy of the folders with tests in them: the working tree keeps its files.
TREE="$tmp/tree"
mkdir -p "$TREE/src" "$TREE/$(dirname "$CHAY")"
cp -R tests "$TREE/tests"
cp -R src/modules "$TREE/src/modules"
cp "$CHAY" "$TREE/$CHAY"
missing() { # EVAL FILE
  local file="$TREE/$2"
  mv "$file" "$tmp/kept"
  if run "$1" 0; then
    echo "$1: $2 is not there and chay.sh ended with 0" >&2
    hidden=1
  else
    echo "$1: red without $2"
  fi
  mv "$tmp/kept" "$file"
  run "$1" 0 || { echo "$1: red with $2 back" >&2; hidden=1; }
}
missing E13 src/modules/messaging/unlock-http.test.ts
missing E13 tests/db/giao-tin-cu.db.test.ts
missing E13 tests/e2e-db/giao-xac-nhan.spec.ts
missing E11 tests/e2e/hop-thu.spec.ts
exit "$hidden"
