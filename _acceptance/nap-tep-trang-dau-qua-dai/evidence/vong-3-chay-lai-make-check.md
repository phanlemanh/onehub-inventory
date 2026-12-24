# Lần chạy lại `make check` sau vòng 3 (23/12)

Vòng 3 chấm commit 6354fe72e trên Mini M6-01: sáu phép E1–E6 đạt, `npm run build` và `make e2e` thoát 0, riêng `make check` thoát 2. Phán quyết của vòng là TRẢ LẠI và được giữ nguyên trong sổ chạy.

**Lần đỏ (vòng 3).** Dừng ở bước kiểu, nên phần bài đơn vị chưa chạy:

```text
.next/types/validator.ts(454,39): error TS2307: Cannot find module '../../src/app/api/v1/company-layer/pending-projects/[id]/link/route.js'
make: *** [typecheck] Error 2
```

**Nguyên nhân.** Đường API ấy không có ở commit được chấm, cũng không có ở main; nó thuộc nhánh `claude/danh-muc-du-an-vnre-tron`, chạy trên máy này ngay trước đó. Kit dọn bản chép bằng `git clean -fd`, lệnh này không xoá `.next` vì git bỏ qua thư mục ấy. Bước build của chính vòng 3 đã sinh lại `.next/types` lúc 20:20:59 giờ VN.

**Kiểm trước khi chạy lại (13:56Z).** Bản chép ở đúng 6354fe72e1c72515a8be827070e0efbeebdfb811; `.next/types` có 0 dòng `pending-projects`; không bài nào khác đang chạy. Không xoá tay tệp nào.

**Chạy lại một lần, 13:56:37Z đến 14:01:52Z, thoát 0:**

```text
may-phu: chạy s4 nap-tep-trang-dau-qua-dai trên Mini M6-01 tại 6354fe7
may-phu: chạy ở mini-m6-01:/Users/manhpl/dev/worktrees.noindex/may-phu-onehub-inventory
6354fe72e1c72515a8be827070e0efbeebdfb811
 Test Files  484 passed (484)
      Tests  13750 passed | 3 skipped (13753)
make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance
dung-cay: {"ma":0,"dung":null,"lan":null}
```

Căn cứ: luật 48 mục 3 của đợt, lời chủ kho 21/12 12:08Z «Luật 48 mục 3 áp cho đỏ do hạ tầng», dòng luật nêu «.next cũ».
