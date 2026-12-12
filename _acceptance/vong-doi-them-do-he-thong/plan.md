---
slug: vong-doi-them-do-he-thong
plan_approved_by: Manh Phan
plan_approved_at: 2026-12-12
---

# Kế hoạch — vong-doi-them-do-he-thong (hàng 1x)

Hợp đồng: `contract.md` cùng hồ sơ (đã duyệt 12/12). Trước việc 1: lấy nhánh chính mới nhất về nhánh, đo đường nền khi máy trống.
Ba việc nối tiếp, không việc nào độc lập (cùng một tệp công cụ và một tệp bài kiểm).

| # | Việc | Tệp | Kiểm từng việc | Phục vụ | independent |
|---|------|-----|----------------|---------|-------------|
| 1 | Viết trước các ca mới trong bài kiểm (đỏ trên công cụ cũ): bốn nhóm `luu-cua-thuc-the-khac`, `luu-cua-tro-cua-luu`, `luu-cua-sai-dang`, `khoi-khong-man-van-kiem`; thêm sổ cổng 19b vào bản sao; bảng ô đã duyệt thêm `FeeScheduleVersion` (76 ô, 15 dòng cổng) | `tests/vong-doi-thao-tac.test.ts` | chạy bài: các ca mới đỏ, các ca cũ xanh | E1–E4, E6 | false |
| 2 | Công cụ: dạng ô `luu_cua` (chỉ ô thêm, đứng một mình, có lý do, không trỏ chính nó), cửa lưu = thao tác ô thêm hoặc ô sửa của thực thể được trỏ, đang chạy (không `hang`) và là nút ở màn hiện nó (Hỏi-1, chủ kho duyệt 12/12); kiểm khối của mọi thực thể đã khai kể cả không màn nào kê (Hỏi-2, chủ kho duyệt 12/12); báo cáo thêm nhóm «Thêm trong lần lưu của thực thể khác»; tài liệu đầu tệp | `tools/coverage_matrix/lifecycle.py` | chạy bài: mọi ca xanh trừ các ca cần khối mới của FeeScheduleVersion | E1–E4 | false |
| 3 | Khai lại khối của `FeeScheduleVersion`, bỏ ghi chú «carries no vong_doi block»; `make gen` (không đổi tệp sinh nào thì thôi); chạy kịch bản «khối cũ không đổi» | `ontology/entities/FeeScheduleVersion.yaml` | `python3 tools/coverage_matrix/lifecycle.py --check` xanh; `bash _acceptance/vong-doi-them-do-he-thong/rang/khong-doi.sh` thoát 0; trọn `make test` trước commit (xin lượt máy nếu dãy khác giữ) | E1, E4, E5, E6 | false |

Mỗi phép đo mới có cặp hai chiều trên cùng bản sao: bản sao chưa phá xanh, bản phá đỏ đúng câu ghim. Sau việc 3: dòng nhật ký
wiki (`make log`), rồi lượt chấm.
