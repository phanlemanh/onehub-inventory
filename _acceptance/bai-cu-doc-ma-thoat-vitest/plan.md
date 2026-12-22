# Kế hoạch: bai-cu-doc-ma-thoat-vitest

1. **Sửa `bai-cu.mjs`** — Files: `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs`. Thêm `oldSuitesVerdict(pinned,
   ran, run)` theo thứ tự của design.md; `main` giữ kết quả `spawnSync`, đọc báo cáo khi có; `--thu` chạy mười ca qua hàm
   ấy và in tên từng ca. Verify: `bash _acceptance/bai-cu-doc-ma-thoat-vitest/rang/chay.sh E1` … `E5` xanh, và E1, E3
   đỏ trên bản cũ (đã thấy ở S1). Phục vụ E1–E5. independent: false.
2. **Ghim lại DT-8** — Files: `_acceptance/dat-va-duong-thap-tang/run-log.jsonl`, `evidence-report.md` (do repin-lane
   ghi). Sau commit của bước 1: xin khe mini, `repin-lane --slug dat-va-duong-thap-tang --reason "bai-cu.mjs đọc mã thoát
   của vitest (Ngoài-13 của 18d)" --write`, dự tính 60–120′. Verify: `chay.sh E6`. Phục vụ E6. independent: false.
3. **Kiểm vùng** — `chay.sh E7`. Phục vụ E7.
