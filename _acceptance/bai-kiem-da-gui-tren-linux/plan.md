# bai-kiem-da-gui-tren-linux — kế hoạch

| Task | Files | Verify | Phục vụ | independent |
|---|---|---|---|---|
| T1 — bảng số của từng hệ, sáu phần soi, hạn 480 giây | `tests/e2e/gui-can-zalo-bon-kho.spec.ts` | `bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh E1` | E1 | false |
| T2 — phép đo trên Chromium của Linux và ba lỗi cài vào sản phẩm | `_acceptance/bai-kiem-da-gui-tren-linux/rang/**` | `bash _acceptance/bai-kiem-da-gui-tren-linux/rang/chay.sh vua` | E2, E3, E4 | false |
| T3 — dòng nhật ký, trả sổ của ZL-8 về bản của nhánh chính | `wiki/log/`, `_acceptance/gui-can-qua-zalo-cua-san/decisions.jsonl` | `make ontology` | — | true |
