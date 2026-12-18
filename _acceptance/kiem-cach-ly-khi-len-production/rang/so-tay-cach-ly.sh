#!/usr/bin/env bash
# E5b · the runbook's cach-ly row for anon/authenticated privileges names the project of the red environment, not only
# the staging project. Usage: bash so-tay-cach-ly.sh [runbook file] (default: docs/van-hanh/dua-ban-len.md from repo root).
set -uo pipefail
goc="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
tep="${1:-$goc/docs/van-hanh/dua-ban-len.md}"
dong=$(grep -E '^\| `cach-ly` +\| `vai anon co quyen tren' "$tep")
if [ -z "$dong" ]; then echo "so-tay: không thấy hàng cach-ly vai anon trong $tep"; exit 1; fi
if grep -q 'SQL Editor của dự án bản thử' <<<"$dong"; then echo "so-tay: hàng cach-ly vẫn chỉ dự án bản thử"; exit 1; fi
if ! grep -q 'SQL Editor của dự án môi trường ấy' <<<"$dong"; then echo "so-tay: hàng cach-ly không chỉ dự án môi trường đỏ"; exit 1; fi
echo "so-tay: hàng cach-ly chỉ dự án môi trường đỏ"
