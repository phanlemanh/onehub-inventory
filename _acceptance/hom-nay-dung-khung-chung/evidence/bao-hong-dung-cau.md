# Bài đòi đúng câu báo hỏng: phá một lần ở cây sao

Chạy ngày 29/12/2026, lúc 01:42, ở máy Studio, Node 24.16.0. Cây sao là các tệp của `2f09b7b0852d02c7762a967a724ba6663dcf69c8`, cộng bản mới của
`tests/hom-nay-dung-khung-chung/left-while-saving.test.tsx`. Đây không phải lượt chấm. Phép này chưa nằm trong bảng phá `rang/pha-bang.mjs`, nên các lần
đo sau KHÔNG tự chạy lại nó.

Cách phá: khi lần lưu hỏng mà người dùng đã đóng hộp, cho máy báo câu «đã lưu» thay cho câu nói vì sao hỏng. Hai chỗ:

```diff
--- a/src/modules/listings/ui/record-parts/draft-move.tsx
+++ b/src/modules/listings/ui/record-parts/draft-move.tsx
@@ -160,7 +160,7 @@
-      if (!ways || over) notifyResult({ message: why });
+      if (!ways || over) notifyResult({ message: DRAFT_COPY.moveDone(codeOf(chosen)) });
--- a/src/modules/listings/ui/record-parts/keeper-change.tsx
+++ b/src/modules/listings/ui/record-parts/keeper-change.tsx
@@ -318,7 +318,7 @@
-      if (!ways || OVER.has(outcome.kind)) notifyResult({ message });
+      if (!ways || OVER.has(outcome.kind)) notifyResult({ message: KEEPER_COPY.changed(unitNumber, person?.name ?? null) });
```

Lệnh, chạy ở gốc cây sao: `npx vitest run --coverage.enabled=false --maxWorkers=1 tests/hom-nay-dung-khung-chung/left-while-saving.test.tsx`

| Lượt | Mã thoát | Kết quả |
| --- | --- | --- |
| Bài mới, mã nguyên | 0 | 26 đạt |
| Bài mới, mã đã phá | 1 | 13 đỏ, 13 đạt |
| Bài mới, gỡ chỗ phá | 0 | 26 đạt; hai tệp sản phẩm trùng từng byte với bản gốc |
| Bài cũ, mã đã phá | 1 | 1 đỏ, 25 đạt |

Mười hai ca «told once, with no button», sáu ca của mỗi hộp, đều đỏ với cùng câu «does not say why it was not saved». Ví dụ:

> AssertionError: does not say why it was not saved: expected 'Đã đổi người giữ 1101 sang [Tên] A.' to match /Chưa đổi được người giữ/

> AssertionError: does not say why it was not saved: expected 'Đã gắn tin sang căn S1.05-1260.' to match /Chưa lưu được .*máy chủ báo lỗi/

Ca thứ mười ba là «KNOWN FAULT, Đổi người giữ căn, mất mạng», đỏ vì nó cũng đọc câu báo ấy. Ở bài cũ chỉ có ca này đỏ, nên báo nhầm ở hộp «Gắn sang căn khác»
và ở năm cách hỏng kia của «Đổi người giữ căn» thì bài cũ không bắt được.
