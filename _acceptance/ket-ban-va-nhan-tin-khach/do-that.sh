#!/usr/bin/env bash
# The paid measure of row ZL-8a, for the owner to run in a terminal: it asks for the Claude key unseen, tries it free of
# charge, then measures. The key stays in that one process. Cut off: run the same line again.
# Before the key is asked for, the words and the code of the reading must be the ones locked in decisions.jsonl
# (d-20261229T070000Z-133): a run on anything else would be paid for twice.
#   with --may-gia --hoi-khoa: the same against a stand-in server, no money
set -euo pipefail
cd "$(dirname "$0")/../.."
evidence=_acceptance/ket-ban-va-nhan-tin-khach/evidence
labels=_acceptance/tra-loi-thanh-ket-qua-goi/evidence/nhan-soi.json
locked='{"words":"bb5d0437b0732fde7c9df58e47d05f7bc1e705d07957e5143e54b5f1ef2a59c2","code":"d749bbed56d4c41b44d24dad134e4a2ab991dcf0b127b0bd24a92fd80c4a9e69"}'
# The price rule is another row's too, so it is held by itself, by the file that row settled on.
rules=459928edd577d7603c4311803df24f36140435e4da884a9b97c021bcd4e8a540
found=$(shasum -a 256 src/modules/listings/edit-rules.ts | cut -d' ' -f1)
if [ "$found" != "$rules" ]; then
  echo "Luật đọc giá đã khác bản đã khoá (đang là $found), nên chưa hỏi khoá và chưa gọi lần nào. Nhắn lại vào phiên ZL-8a." >&2
  exit 3
fi
now=$(node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/bam.ts)
if [ "$now" != "$locked" ]; then
  echo "Phần máy đọc tin đã khác bản đã khoá, nên chưa hỏi khoá và chưa gọi lần nào. Nhắn lại vào phiên ZL-8a." >&2
  exit 3
fi
# Which tree is measured, to be held against the commit that comes after: its last commit and the patch on top of it.
if [ -f "$labels" ] && [[ " $* " != *" --may-gia "* ]]; then
  head=$(git rev-parse HEAD)
  merging=$(git rev-parse -q --verify MERGE_HEAD || true)
  patch=$(git diff --binary HEAD -- . ":(exclude)$evidence" | shasum -a 256 | cut -d' ' -f1)
  printf '{"at":"%s","reading":%s,"head":"%s","merging":"%s","patch":"%s"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$now" "$head" "$merging" "$patch" >> "$evidence/cay-do.jsonl"
fi
exec node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/run.ts \
  --loi-chu-kho d-20261229T062831Z-130 "$@"
