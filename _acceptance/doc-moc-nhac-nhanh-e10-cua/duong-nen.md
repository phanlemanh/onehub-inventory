---
slug: doc-moc-nhac-nhanh-e10-cua
at: 2026-12-21T13:22:08.724Z
sha: 3aab92c6ab6915a74ba0aeab18465cb94c3d0387
nen: do
cong_cu: xanh
suite: do
luoi: do
engine: xanh
---

## Dòng đỏ

- nen suite: DO SAN executors.script.check ma 2
- nen luoi: 1 vi pham co san
- VIOLATION [nhan-can-va-doi-nguoi-giu]: evidence is stale — code changed after verify (verified_commit fd43112352cf3128c3c17e58e9802d275ab68bfa); re-run verify before merge. Changed:

## Dòng vàng

- không có

## Ghi chú (dãy C, 2026-12-21)

- `nen suite` đỏ chỉ ở `tests/coverage-matrix.test.ts` (1 tệp, 3 ca; 437 tệp khác xanh): nguyên nhân là chính hồ sơ này —
  hợp đồng khai `screens: []` mà thiếu mục «Vai × Màn». Không phải đỏ sẵn của main. Đã thêm mục ở commit d501b277c;
  `make coverage-matrix` nay xanh. Hồ sơ `luat-nhac-coc-tam-ngung-vao` mắc cùng dạng, đã sửa trên nhánh của nó (51788e86f).
- `nen luoi` đỏ vì một vi phạm có sẵn ở hồ sơ `nhan-can-va-doi-nguoi-giu`, khi so với gốc cũ 847db93ac. Hồ sơ đó đã ký và
  gộp vào main 3aab92c6a; so với `origin/main` thì lưới sạch (như đã ghi ở hồ sơ `luat-nhac-coc-tam-ngung-vao`).
