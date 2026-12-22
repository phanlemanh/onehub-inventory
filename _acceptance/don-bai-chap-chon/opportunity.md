---
schema_version: 1
slug: don-bai-chap-chon
feature: Bộ kiểm của kho thôi đỏ chập chờn ở ba chỗ đã biết, và mọi ca cùng lớp được quét một lượt chứ không vá từng ca
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: CM-6
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng CM-6 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10`
Mốc: Bản thử để test: bản main lên bản thử cho chủ kho thử, và bộ kiểm thôi đỏ chập chờn — 23/12/2026.

Bộ kiểm của kho thôi đỏ chập chờn ở ba chỗ đã biết, và mọi ca cùng lớp được quét một lượt chứ không vá từng ca

Vì sao: Sổ đợt Studio 18/12 ghi ba lớp chập chờn làm đỏ CI và lượt chấm: (1) tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts E8 ở 1440 đỏ 2/10 trên main, vì bài chụp «before» khi lịch sử của căn chưa tải xong, không chờ [data-history="loading"] rời đi; (2) tests/cong-chay.test.ts đỏ hiếm khi chạy chung với tests/chay-lai-ci.test.ts, vì bài sau nạp config Playwright mà không đặt E2E_PORT và E2E_DB_PORT nên trùng cổng; (3) các ca vitest sát trần 20 giây trên runner CI, như tests/vong-doi-thao-tac.test.ts dòng 1031 (21,2 giây ở #359) và src/modules/company-config/ui/layer-screen.test.tsx. Mỗi lần đỏ tốn một lượt chạy lại

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: E8 chờ lịch sử về rồi mới chụp «before» và chạy 20 lượt liền ở 1440 không đỏ; tests/chay-lai-ci.test.ts đặt E2E_PORT và E2E_DB_PORT trước khi nạp config; đo thời gian từng ca vitest trên runner CI, ca nào quá 10 giây thì làm nhanh lại hoặc tách nhỏ, không nới trần; quét cả lớp theo quyết định 0056; không bỏ hay làm yếu bài nào» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: E8 chờ lịch sử về rồi mới chụp «before» và chạy 20 lượt liền ở 1440 không đỏ; tests/chay-lai-ci.test.ts đặt E2E_PORT và E2E_DB_PORT trước khi nạp config; đo thời gian từng ca vitest trên runner CI, ca nào quá 10 giây thì làm nhanh lại hoặc tách nhỏ, không nới trần; quét cả lớp theo quyết định 0056; không bỏ hay làm yếu bài nào
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: E8 chờ lịch sử về rồi mới chụp «before» và chạy 20 lượt liền ở 1440 không đỏ; tests/chay-lai-ci.test.ts đặt E2E_PORT và E2E_DB_PORT trước khi nạp config; đo thời gian từng ca vitest trên runner CI, ca nào quá 10 giây thì làm nhanh lại hoặc tách nhỏ, không nới trần; quét cả lớp theo quyết định 0056; không bỏ hay làm yếu bài nào» khi hết timebox
- Timebox: [đề xuất] 2026-12-23 (mốc Bản thử để test: bản main lên bản thử cho chủ kho thử, và bộ kiểm thôi đỏ chập chờn)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có CM-6. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».
