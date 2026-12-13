#!/usr/bin/env bash
# Launch commands for the re-pin turn of luat-cham-va-bai-do-hong (G-1012-38, condition 3).
# The red lane repin-20261210T085705Z-81556 lost 91 machine minutes to three launch mistakes:
#   DB_LANE unset; CLAUDE_PLUGIN_ROOT pointed at feature-loop; the head was not on GitHub for dat-khoa E7.
# This file fixes the environment once, so no turn types it again by hand.
#
#   bash lenh-ghim-lai.sh bay-thu            five-minute dry run: one eval of each red family, stops at the first red
#   bash lenh-ghim-lai.sh ghim [--tung-ho-so] [--tran-phut <n>] <slug> ...   the re-pin lane, only for the stale records
#
# Run it while holding s4, with giu-nhip as the outermost command (the chan-s4 hook requires it):
#   node /Users/manhphan/dev/delivery-loop/plugins/dispatch/scripts/giu-nhip.mjs -- bash _acceptance/luat-cham-va-bai-do-hong/lenh-ghim-lai.sh bay-thu
set -euo pipefail

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
cd "$ROOT"

# Lane V's own database (tests/support/lane.ts). There is no default lane.
export DB_LANE=v22a DB_PORT=5593 # own container: onehub-inventory-db-v (5570, 30/11) is not lane V's (LUAT.md, line V 14:34Z)
# The evals read CLAUDE_PLUGIN_ROOT as the acceptance-gate root, as CI sets it (ci.yml, KIT_TAG v3.7.0).
# Never point it at feature-loop. tools/kit-root.mjs would fall back to the plugin cache, an older kit than CI.
AG=/Users/manhphan/dev/delivery-loop/plugins/acceptance-gate
FL=/Users/manhphan/dev/delivery-loop/plugins/feature-loop
export CLAUDE_PLUGIN_ROOT="$AG"
# The repin lane blanks DATABASE_URL itself for the suites; keep it blank for the dry run too.
export DATABASE_URL=

mot() { # one eval: label, then the command exactly as evals.yaml writes it
  local nhan="$1"; shift
  local t0=$SECONDS
  if bash -c "$*"; then echo "bay-thu: $nhan xanh ($((SECONDS - t0)) s)"
  else local st=$?; echo "bay-thu: $nhan ĐỎ (mã $st) — dừng, nhả s4, báo G; không chạy làn ghim" >&2; exit "$st"; fi
}

tien_de() { # G-1112-77: the kit the evals use must be CI's, and the machine must be on mains power
  local ban
  ban="$(node -p 'require(process.argv[1]).version' "$CLAUDE_PLUGIN_ROOT/.claude-plugin/plugin.json")"
  echo "bộ máy: $CLAUDE_PLUGIN_ROOT — acceptance-gate $ban"
  [ "$ban" = "3.7.0" ] || { echo "bộ máy $ban khác 3.7.0 của CI — dừng" >&2; exit 2; }
  pmset -g batt | head -1 | grep -q "AC Power" \
    || { echo "máy đang chạy pin — cắm điện rồi chạy lại; lượt 90 phút sẽ chết khi máy ngủ" >&2; exit 2; }
}

case "${1:-}" in
  bay-thu)
    tien_de
    # dat-khoa E7 reads PR #134, merged on 28/11, so it no longer compares heads: the check only says where the head is.
    [ "$(git rev-parse HEAD)" = "$(git ls-remote origin "refs/heads/$(git branch --show-current)" | cut -f1)" ] \
      || echo "bay-thu: đầu nhánh chưa lên GitHub — ghim trên HEAD, chủ kho đưa lên sau" >&2
    # chay.sh needs the lane's Postgres up (LUAT.md, line V); a container left up by an earlier dry run is reused.
    docker ps -q --filter "name=^onehub-inventory-db-$DB_LANE\$" | grep -q . \
      || make db-up DB_LANE="$DB_LANE" DB_PORT="$DB_PORT" >/dev/null
    mot "chuan-hoa-he-design E5" 'bash _acceptance/chuan-hoa-he-design/rang/chay.sh E5'
    mot "chuan-hoa-he-design E14 (cũng là sua-ba-luat-lint-giao-dien E9)" \
      'R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .'
    mot "dat-khoa-cau-hoi-hien E7" 'node _acceptance/dat-khoa-cau-hoi-hien/rang/ci.mjs'
    echo "bay-thu: ba họ đỏ cũ đều xanh — làn ghim chạy được"
    ;;
  ghim)
    shift
    [ "$#" -gt 0 ] || { echo "ghim: kê các hồ sơ lưới trước-gộp báo cũ" >&2; exit 3; }
    tien_de
    # Lane flags of the kit pass through (G-1112-128: --tung-ho-so, --tran-phut <n>); every other word is a record.
    args=()
    while [ "$#" -gt 0 ]; do
      case "$1" in
        --tran-phut) args+=("$1" "$2"); shift 2 ;;
        --*) args+=("$1"); shift ;;
        *) args+=(--slug "$1"); shift ;;
      esac
    done
    node "$FL/scripts/repin-lane.mjs" --root . --ag-root "$AG" "${args[@]}" \
      --reason "luat-cham-va-bai-do-hong took main $(git rev-parse --short origin/main); lane V database, CI kit root" --write
    ;;
  *) echo "usage: lenh-ghim-lai.sh bay-thu | ghim <slug> ..." >&2; exit 3 ;;
esac
