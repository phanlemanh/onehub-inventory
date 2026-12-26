#!/usr/bin/env bash
# The paid measure of row ZL-6, for the owner to run in a terminal: it asks for the Claude key unseen, tries it free of
# charge, then measures. The key stays in that one process. Cut off: run the same line again.
# Before the key is asked for, the words and the code of the reading must be the ones locked in decisions.jsonl
# (d-20261226T041840Z-111): a run on anything else would be paid for twice.
#   with --may-gia --hoi-khoa: the same against a stand-in server, no money
set -euo pipefail
cd "$(dirname "$0")/../.."
evidence=_acceptance/tra-loi-thanh-ket-qua-goi/evidence
locked='{"words":"bb5d0437b0732fde7c9df58e47d05f7bc1e705d07957e5143e54b5f1ef2a59c2","code":"5dba79f93b51e7ce7f995249e7a16b3a61b7563e6d444260b56296b31a9368a3"}'
now=$(node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/bam.ts)
if [ "$now" != "$locked" ]; then
  echo "Phần máy đọc tin đã khác bản đã khoá, nên chưa hỏi khoá và chưa gọi lần nào. Nhắn lại vào phiên ZL-6." >&2
  exit 3
fi
# Which tree is measured, to be held against the commit that comes after: its last commit and the patch on top of it.
if [ -f "$evidence/nhan-soi.json" ] && [[ " $* " != *" --may-gia "* ]]; then
  head=$(git rev-parse HEAD)
  merging=$(git rev-parse -q --verify MERGE_HEAD || true)
  patch=$(git diff --binary HEAD -- . ":(exclude)$evidence" | shasum -a 256 | cut -d' ' -f1)
  printf '{"at":"%s","reading":%s,"head":"%s","merging":"%s","patch":"%s"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$now" "$head" "$merging" "$patch" >> "$evidence/cay-do.jsonl"
fi
exec node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/run.ts \
  --loi-chu-kho d-20261224T230822Z-43 "$@"
