#!/usr/bin/env bash
# Does chay.sh say it when a part of a measure is red? Every command it calls is replaced by one that does nothing, and then each of
# them is made to fail once: chay.sh has to end with an error every time. Runs no test and needs no database.
#   bash …/rang/thu-chay.sh          every branch
# What each call was is written down, so that a branch that calls no unit test, no Postgres or no browser where its eval asks for
# one is said here too.
set -euo pipefail
cd "$(dirname "$0")/../../.."
CHAY=_acceptance/tra-loi-thanh-ket-qua-goi/rang/chay.sh
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/bin" "$tmp/calls"

# One call is one folder, which only one process can make. The reader of the paid report is asked to be red by three of its calls
# (`--pha`): it says every pinned word then, and a red one of those is a break that stayed green.
cat >"$tmp/bin/npx" <<'SH'
#!/bin/bash
n=1
until mkdir "$CALLS/$n" 2>/dev/null; do n=$((n + 1)); done
echo "${0##*/} $*" >"$CALLS/$n/call"
case " $* " in
  *" --pha "*)
    [ "$n" = "$RED" ] && exit 0
    echo "wrong price suggested; message missing from the run; measured another version"
    exit 1
    ;;
esac
[ "$n" != "$RED" ]
SH
chmod +x "$tmp/bin/npx"
for name in node python3 make bash; do cp "$tmp/bin/npx" "$tmp/bin/$name"; done

run() {
  rm -rf "$tmp/calls" && mkdir "$tmp/calls"
  CALLS="$tmp/calls" RED="$2" PATH="$tmp/bin:$PATH" /bin/bash "$CHAY" "$1" >"$tmp/said" 2>&1
}

hidden=0
kinds() { # <branch>: the kinds of test its eval asks for
  case "$1" in
    E10) echo "unit" ;;
    E2) echo "unit postgres" ;;
    E5) echo "postgres browser" ;;
    E11) echo "unit browser" ;;
    anh) echo "browser" ;;
    *) echo "unit postgres browser" ;;
  esac
}
for id in $(sed -n 's/^  \(E[0-9]*\|anh\))$/\1/p; s/^  \(E[0-9]*\))$/\1/p; s/^  \(anh\))$/\1/p' "$CHAY" | sort -uV); do
  run "$id" 0 || { echo "$id: red with nothing red" >&2; cat "$tmp/said" >&2; hidden=1; }
  calls=$(find "$tmp/calls" -mindepth 1 -maxdepth 1 | wc -l | tr -d ' ')
  all=$(cat "$tmp"/calls/*/call)
  for kind in $(kinds "$id"); do
    case "$kind" in
      unit) of='vitest run --coverage.enabled=false' ;;
      postgres) of='vitest run -c vitest.db.config.ts' ;;
      browser) of='playwright test' ;;
    esac
    grep -qF -- "$of" <<<"$all" || { echo "$id: calls no $kind test" >&2; hidden=1; }
  done
  for red in $(seq 1 "$calls"); do
    if run "$id" "$red"; then
      echo "$id: call $red of $calls failed and chay.sh ended with 0" >&2
      hidden=1
    fi
  done
  echo "$id: $calls calls, each of them red once"
done

# A test file that is not there: named, and red. The script runs in a tree of links, with one more name in one of its commands.
rang=$(dirname "$CHAY")
mkdir -p "$tmp/tree/$rang"
for one in *; do [ "$one" = _acceptance ] || ln -s "$PWD/$one" "$tmp/tree/$one"; done
gone() { # <branch> <the command> <the path it has to name> <what is written in the command>
  awk -v id="  $1)" -v call="    xanh $2 " '$0 == id { on = 1 } on && !done && index($0, call) == 1 { $0 = $0 " " gone; done = 1 } { print }' \
    gone="$4" "$CHAY" >"$tmp/tree/$rang/chay.sh"
  if cmp -s "$CHAY" "$tmp/tree/$rang/chay.sh"; then
    echo "$1: calls no $2: a missing file was not tried" >&2
    hidden=1
  elif CHAY="$tmp/tree/$rang/chay.sh" run "$1" 0 || ! grep -qF "NO SUCH TEST FILE: $3" "$tmp/said"; then
    echo "$1: $2 ran without $3 and nobody said so" >&2
    hidden=1
  else
    echo "$1: $2 says that $3 is not there"
  fi
}
gone E8 don_vi tests/khong-co.test.ts tests/khong-co.test.ts
gone E8 db tests/db/goi-y-tra-loi-khong-co.db.test.ts khong-co
gone E8 db_chung tests/db/khong-co.db.test.ts khong-co
exit "$hidden"
