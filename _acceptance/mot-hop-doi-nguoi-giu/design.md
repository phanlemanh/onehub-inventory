# Thiết kế: một hộp «Đổi người giữ», và dòng «Đã ghi» của căn đã xoá

## Cách làm

1. **Một nơi vẽ** (`box-target.ts`). Kho nhớ các nơi đang đứng, theo thứ tự tới; hộp mở ra thì giao cho nơi tới sau cùng. Ở Hộp thư nơi ấy là hồ sơ căn.
   Nơi giữ hộp không đổi khi có nơi khác tới, nên điều đã chọn trong hộp không mất.
2. **Không chọn «chỉ hồ sơ được vẽ».** Nút dưới tin vẫn phải mở được hộp khi trang không có hồ sơ nào của căn ấy (AC-2).
3. **Căn đã xoá** (`copy.ts`, `reply-block.tsx`). Mã rỗng thì đổi câu và không vẽ đường dẫn. Máy chủ đã trả mã rỗng từ trước, không đổi gì ở đó.

## Đặc tả UX

Không màn mới, không nút mới, không trạng thái mới. Hộp giữ nguyên hình và chữ; một câu của dòng «Đã ghi» đổi như AC-4.
