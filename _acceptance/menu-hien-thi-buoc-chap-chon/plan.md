# menu-hien-thi-buoc-chap-chon — kế hoạch

| Task | Files | Verify | Phục vụ | independent |
|---|---|---|---|---|
| T1 — phép chứng minh: bước cũ đỏ, bước mới xanh | `_acceptance/menu-hien-thi-buoc-chap-chon/rang/**` | `bash _acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh E1` | E1 | false |
| T2 — bước kiểm hỏi trang một lần | `tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts` | `bash _acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh E2` | E1, E2, E3 | false |
| T3 — dòng nhật ký | `wiki/log/` | `make ontology` | — | true |
