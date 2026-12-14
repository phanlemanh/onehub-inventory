---
slug: nap-tep-ai-de-xuat
at: 2026-12-14T09:58:00Z
route: http://127.0.0.1:<cổng tạm>/nhap-tep (tạm, mã của PR #310 tại 86984e7d trên Postgres dãy nte; dòng «Máy đoán» vẽ thêm lên màn thật)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (gui-kem-the)
options: evidence/design-pass/dung-canh--1440--light.png · evidence/design-pass/thay--1440--light.png · evidence/design-pass/hoi4-can-nguoi--1440--light.png · evidence/design-pass/hoi2-tom-tat--1440--light.png
divergence: opened
ds_skill: inventory-ui
states: [hong, dung-canh, thay, hoi4-can-nguoi, hoi2-tom-tat]
breakpoints: [desktop-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---
# design-pass — nap-tep-ai-de-xuat

Màn Nạp tệp thật trong khung App Shell thật, bằng mã của PR #310 (lát này đứng trên nó), đăng nhập vai Đầu chủ của
một sàn thử, tệp thử sáu dòng: «Mã căn», «Giá chào», «DT», «Giá TT», «Sổ», «Phí QL», «Ghi chú». Máy chủ là máy chủ
thật; chỉ các dòng «Máy đoán» là chữ và nút vẽ thêm lên màn bằng lớp màu của kho (huy hiệu `info-light` của ReUI, nút
«Đúng», «Không phải» chép từ chính dòng cột hoà). Chưa có mã nào của lát này. Bài chụp tạm không vào kho.

Đề xuất vẽ trên màn (giả định AI trả về):

- «Sổ» (tầng từ điển: «Tên cột gần với Pháp lý») — AI: Pháp lý, lý do «Giá trị «Chờ sổ», «Đã có sổ» là tình trạng sổ
  của căn».
- «Phí QL» (sắp thành trường riêng kiểu Chữ) — AI: trường riêng «Phí quản lý» · Số.
- «Giá TT» (sắp thành trường riêng kiểu Số) — AI: có lẽ là trường chuẩn «Giá chốt».

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| hong — AI lỗi hay từ chối: màn y như hôm nay | 1440 · 1024 | light · dark | evidence/design-pass/hong--1440--light.png · hong--1024--dark.png |
| dung-canh — Hỏi-3 lối khuyên: dòng AI đứng cạnh lời của tầng từ điển; Hỏi-4 lối khuyên: đề xuất mềm trên dòng trường riêng | 1440 · 1024 | light · dark | evidence/design-pass/dung-canh--1440--light.png · dung-canh--1024--dark.png |
| thay — Hỏi-3 lối khác: dòng AI thay lời của tầng từ điển | 1440 · 1024 | light · dark | evidence/design-pass/thay--1440--light.png · thay--1024--dark.png |
| hoi4-can-nguoi — Hỏi-4 lối khác: «Giá TT» thành câu «Cần người», «Còn N câu» tăng một | 1440 · 1024 | light · dark | evidence/design-pass/hoi4-can-nguoi--1440--light.png · hoi4-can-nguoi--1024--dark.png |
| hoi2-tom-tat — Hỏi-2 lối khác: thêm dòng «Máy đoán 3 cột» cạnh «Còn N câu» | 1440 · 1024 | light · dark | evidence/design-pass/hoi2-tom-tat--1440--light.png · hoi2-tom-tat--1024--dark.png |

Mọi ảnh: trang không cuộn ngang ở 1024 và 1440.

## Cảnh ngữ-cảnh

- Không cần: `context: host-embedded` — màn chụp trong App Shell thật, từ bước Chọn tệp vào bước Ghép cột.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Không có: dấu «Máy đoán» dùng huy hiệu `info-light` sẵn có, khác màu với «Máy sửa» (`primary-light`), «Cần người»
  (`warning-light`) và «Giữ nguyên» (`success-light`), nên đọc ra ngay đâu là lời của AI.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có. Ghi để S3: ở lối «Cần người» của Hỏi-4, bản thật đưa dòng «Giá TT» lên bảng chính cùng các dòng chờ người;
  bản vẽ chỉ tô vàng dòng trong khối gập. Độ tương phản của `info-light` ở chủ đề tối do E7 (axe sáng và tối) chấm ở S4.
