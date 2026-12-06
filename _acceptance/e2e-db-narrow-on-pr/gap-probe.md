---
slug: e2e-db-narrow-on-pr
at: 2026-12-02T09:40:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

# Gap-probe — e2e-db-narrow-on-pr

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract, evals (AC-3, E3, E3b) | Ghi vết chỉ phủ bước chuẩn bị; quét chuỗi bỏ sót src, cấu hình dựng, Makefile và mk, và không bắt đường ghép động | Một tệp trong src hay một bước khác của ci-db đọc tệp mà danh sách gạt ra; PR chỉ sửa tệp ấy dùng lại lượt xanh dù bài lẽ ra đỏ | Quét thêm src và cấu hình dựng; ghim chuỗi lệnh của make ci-db; bắt tên thư mục đứng riêng | fixed: E3 ghim `make -n ci-db` bằng danh sách viết trước; E3b quét thêm src, next.config.ts, postcss.config.mjs và mọi tên thư mục đứng riêng (một ngoại lệ có tên); giới hạn đường dựng hoàn toàn từ biến ghi ở Notes |
| P1 | evals (E6), contract (AC-6) | So nền đã vá với HEAD là thước vòng tròn | patched.py lỡ đổi thêm needs của check; HEAD bằng nền đã vá nên E6 xanh | So dòng mã với danh sách dòng bớt và thêm viết trước, không dùng công cụ vá | fixed: rang/same.py so dòng mã (bỏ chú thích) với REMOVED/ADDED viết trước; bản phá đổi needs của check đỏ có tên dòng |
| P1 | evals (E2, E3, E3b), design | Chưa ghim cách khớp mẫu docs/*.md với docs/van-hanh | Bộ khớp kiểu fnmatch cho docs/*.md ăn cả docs/van-hanh/khoi-phuc.md; d-5 mất tác dụng mà không ai biết | Ma trận dùng đúng hai tệp sổ vận hành và một đối chứng docs/x.md; ghi rõ khớp bằng hàm của ci_inputs.py | fixed: ma trận có docs/van-hanh/khoi-phuc.md, nhat-ky-khoi-phuc.md (đổi) và docs/START-HERE.md (giữ); E3, E3b khớp bằng ci_inputs.is_not_input |
| P2 | decisions (d-7), contract (AC-5) | Giữ 60 ở bản vá đã ký làm mốc cảnh báo của ci-thu.sh, tách khỏi trần thật 90 | ci-thu.sh --kiem-tran cảnh báo ở 40 phút trên lượt 45 phút | Viết lại d-7 hoặc nói rõ hệ quả ở AC-5 | rejected: ci-thu.sh chỉ chạy khi dựng lại runner trên dãy (không phải CI, không chặn gộp); hệ quả ghi ở Notes của hợp đồng |
| P2 | evals (E8), contract (AC-8) | Không phép đo nào giới hạn bài cũ chỉ đổi đúng assert trần | Người làm sửa thêm bài cũ cho xanh; E8 vẫn đạt | So bài cũ với nền: chỉ được bớt đúng assert trần | fixed: E8b (rang/bai-cu.py) đòi dòng bớt duy nhất là assert trần; bản phá bỏ thêm một assert đỏ có tên dòng |

Ghi chú ngoài cap: AC-7 đo khoá trùng, chưa đo cache thật trả lượt xanh — ghi ở Notes; lượt CI thật đầu tiên sau gộp là phép kiểm.
