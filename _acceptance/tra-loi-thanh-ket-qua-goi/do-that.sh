#!/usr/bin/env bash
# The paid measure of row ZL-6, for the owner to run in a terminal: it asks for the Claude key unseen, tries it free of
# charge, then measures. The key stays in that one process. Cut off: run the same line again.
#   with --may-gia --hoi-khoa: the same against a stand-in server, no money
set -euo pipefail
cd "$(dirname "$0")/../.."
exec node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/run.ts \
  --loi-chu-kho d-20261224T230822Z-43 "$@"
