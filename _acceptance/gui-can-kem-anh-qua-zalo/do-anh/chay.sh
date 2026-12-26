#!/bin/bash
# Bấm một lần: cài thư viện Zalo đúng bản đã khoá (nếu thiếu) rồi chạy năm bước đo ảnh.
set -e
cd "$(dirname "$0")/../../.."
[ -f services/zalo/node_modules/zca-js/package.json ] || npm ci --prefix services/zalo --no-audit --no-fund
exec node _acceptance/gui-can-kem-anh-qua-zalo/do-anh/do-anh.mjs "$@"
