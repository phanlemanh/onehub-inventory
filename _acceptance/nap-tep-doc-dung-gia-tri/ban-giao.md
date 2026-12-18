# Bàn giao NT-C — 2026-12-17 (đổi tài khoản, mã bg-20261217T005024Z)

## Đang ở đâu

- S0 và S1 xong. Vòng dừng ở **Cổng Phạm vi**, chờ chủ kho. `contract.md` còn `status: draft`. Chưa có mã.
- Cổng Đáng: đã ghi. `opportunity.md` có `decision: build`, lời nguyên văn của chủ kho ở dòng 1 của `decisions.jsonl`.
- Thẻ: `card.html` trong thư mục này. PR nháp: https://github.com/phanlemanh/onehub-inventory/pull/335
- Nền của nhánh: `main` tại `67e874be3`.

## Sáu câu trên thẻ (chưa ai trả lời)

| Câu | Máy khuyên |
| --- | --- |
| Hỏi-1 · giá lệch bao nhiêu thì hỏi | hơn 5 lần hoặc dưới 1/5 giá ở giữa cột, khi cột có từ 5 giá |
| Hỏi-2 · ô có số điện thoại hay địa chỉ | cả ô không vào tin, bản ghi lần nhập giữ chữ đã che |
| Hỏi-3 · «07/05» thiếu năm | năm nay; ngày chốt và ngày xác nhận lùi một năm nếu rơi vào tương lai |
| Hỏi-4 · «1.250», diện tích «10.500» | hỏi người |
| Hỏi-5 · duyệt màn bằng gì | bản phác chữ; ảnh thật gửi trước lượt chấm |
| Hỏi-6 · mã căn ở hai dòng | một căn một tin, người chọn dòng |

## Việc kế, theo thứ tự

1. Ghi danh dãy L bằng lệnh của đợt từ chính worktree này (`nt-c-doc-dung-gia-tri-f19383`), khi giám sát cho phép. Ba lần trước bị từ chối vì dãy còn ghi phiên ở `distracted-mclean-c7bc54`; không chạm worktree ấy.
2. Chờ chủ kho trả lời thẻ. Đổi câu nào thì ghi dòng sổ thay dòng cũ, sửa hợp đồng và phép đo, dựng lại thẻ. Chọn hai tin ở Hỏi-6 thì AC-6, E2, E5, E7 viết lại.
3. Hỏi giám sát về các tệp ngoài vùng (chưa có trả lời): `ontology/entities/ImportRun.yaml`, `wiki/entities/import-run.md`, `tests/db/nhap-excel.db.test.ts`, `tests/db/nap-tep-ap-giong-truoc.db.test.ts`, các bài mới liệt ở bảng cuối của thiết kế, và `ontology/labels.yaml` nếu cần nhãn.
4. Sau khi duyệt: viết kế hoạch, trình cổng kế hoạch (hạng T3), rồi mới viết mã. Không migration.

## Đã đo và chưa đo

- E9 (bài cũ) xanh 1699 ca; E10 (khuôn màn) thoát 0.
- E1–E7 chưa có bài, E8 chưa có ảnh, E11 chưa chạy thử.
- Đường nền chưa chạy: cần ghi danh và xin lượt trước.
- `make check` chưa chạy trên nhánh này.
- Không xin lượt chấm trước 03:00 ngày 18/12; `NT-G` chấm trước.
