# Lần chạy lại `make check` sau vòng 2 (24/12)

Vòng 2 chấm commit 6e42d44b1 (mã của e4d980699): tám phép E1–E8 đạt, `npm run build` và `make e2e` thoát 0, riêng `make check` thoát 2 trên Mini M6-01. Phán quyết của vòng là REJECT và được giữ nguyên trong sổ chạy.

**Lần đỏ (vòng 2).** Dừng ở bước kiểu, nên các bước sau chưa chạy:

```text
.next/types/validator.ts(347,39): error TS2307: Cannot find module '../../src/app/(app)/settings/zalo/page.js' or its corresponding type declarations.
.next/types/validator.ts(841,39): error TS2307: Cannot find module '../../src/app/api/v1/messaging/channel/code/route.js' or its corresponding type declarations.
make: *** [typecheck] Error 2
```

**Nguyên nhân.** Màn và các đường API ấy không có ở commit được chấm; chúng thuộc PR #399, build trước đó trên cùng máy. `.next` bị git bỏ qua nên không được dọn khi đổi nhánh. Build của chính vòng 2, chạy sau `make check`, đã sinh lại thư mục ấy.

**Kiểm trước khi chạy lại.** Bản chép ở đúng 6e42d44b1; `.next/types/validator.ts` có 0 dòng `zalo`. Không xoá tay tệp nào.

**Chạy lại một lần, thoát 0:**

```text
may-phu: chạy s4 ci-bai-db-ba-luong trên Mini M6-01 tại 6e42d44
may-phu: chạy ở mini-m6-01:/Users/manhpl/dev/worktrees.noindex/may-phu-onehub-inventory
HEAD 6e42d44b175d1617732603f755df5f35356d7218
 Test Files  482 passed (482)
      Tests  13748 passed | 3 skipped (13751)
make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance
KQ check 0
dung-cay: {"ma":0,"dung":null,"lan":null}
```

**Vì sao không tính vòng.** Luật 48 mục 3 của đợt, lời chủ kho 21/12 12:08Z: «Luật 48 mục 3 áp cho đỏ do hạ tầng», dòng luật nêu «.next cũ». Giám sát duyệt một lượt chạy lại qua kit, chỉ chạy ba bộ kiểm chung; kit đánh số 3 nhưng đó không phải vòng chấm.
