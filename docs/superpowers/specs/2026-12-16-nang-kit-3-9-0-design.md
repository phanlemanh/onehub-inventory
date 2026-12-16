# Thiết kế: nâng kit nghiệm thu từ v3.7.0 lên v3.9.0 (một vòng, bỏ qua 3.8.0)

Hồ sơ: `_acceptance/nang-kit-3-9-0/`. Mẫu gần nhất: `_acceptance/nang-kit-3-7-0/` (cùng khuôn: hợp đồng, phép đo ở `rang/`, bản
vá `ci-kit-tag.patch`). Nguồn chỉ dẫn: `CHANGELOG.md` của `phanlemanh/delivery-loop` ở thẻ `v3.9.0` (commit `ed50752f`), hai
mục «Kho tiêu thụ làm gì khi nhận» của `## 3.9.0` và `## 3.8.0`.

## Vì sao

Mốc G của kit (3.9.0, ký 16/12) chỉ tính là «được kho nhận» khi nhánh chính của Inventory có commit kéo kit ở thẻ `v3.9.0`.
Chủ kho chốt 15/12: Inventory là kho nhận duy nhất, nâng một lần từ `v3.7.0`; mốc F (3.8.0) chưa kho nào nhận, nên vòng này
làm đủ phần nhận của cả hai mốc.

## Vòng đổi gì trong kho

1. `.claude/settings.json`: chợ `delivery-loop` `"ref": "v3.7.0"` → `"ref": "v3.9.0"`, một dòng. Tệp thuộc `t3_paths` nên
   vòng là T3.
2. `.github/workflows/ci.yml`, `KIT_TAG` của việc `gate`: `v3.7.0` → `v3.9.0`. Máy bị cấm ghi `.github/workflows/`; bản vá một
   dòng nằm ở `_acceptance/nang-kit-3-9-0/ci-kit-tag.patch` và **chủ kho tự áp** (Hỏi-1).
3. Không đổi tệp nào khác ngoài hồ sơ. Không bật khoá nào.

## Phần nhận của 3.8.0

- **Lớp chép CI** (`scripts/so-khoa.cjs`, `scripts/hop-thu/hinh-dang.mjs`): kho không giữ bản chép nào của khối
  `INIT-CI-COPY-LIST` — việc `gate` kéo trọn kit theo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` của chính bản kéo.
  Đổi `KIT_TAG` là «chép lại». Đo ở AC-5.
- **Nâng kit trước, bật khoá gói đợt sau**: dispatch 3.7.0 từ chối `gop_tha_o_do_san`, `luoi_gop_nhanh` là khoá lạ. Ba gói đợt
  của kho không khai hai khoá ấy và qua bộ kiểm hình dạng của cả hai thẻ (AC-11). Bật chúng là việc sau, khi mọi máy đã cài 3.9.0.
- **Mục bấm gộp mặc định của NM8**: đổi hành vi không có khoá tắt — đợt cho tự gộp có PR đã ký chạm vùng cấm nhận một mục chờ
  người trên hộp quyết định, bộ phát lịch hỏi trạng thái PR (hãm 60 giây mỗi PR). Không có tiêu chí: chỉ thấy được khi một đợt
  chạy trên 3.9.0; đợt đầu sau khi máy cài 3.9.0 là phép thử thật (Known limit).

## Phần nhận của 3.9.0

- **Đổi ghim**: hai dòng trên (AC-1, AC-3), thẻ và bản các gói (AC-2).
- **Cài và kiểm bản cài**: `kiem-ban-cai.mjs --ref v3.9.0` trên một bản kéo có thẻ, cấu hình Claude cô lập — `ĐẠT 8/8` (AC-4).
  Bản `--may` đọc sổ cài thật của máy; máy này đang cài 3.7.0 và chợ là nguồn thư mục trỏ bản làm việc của kit (HEAD trôi theo
  phiên kit), nên cài đúng thẻ rồi chạy `--may` là bước sau gộp (Known limit).
- **Lớp chép CI**: ba tệp (`lib/evidence-core.cjs`, `scripts/pre-merge-check.sh`, `scripts/so-khoa.cjs`) — như 3.8.0, đạt bằng
  đổi `KIT_TAG`. AC-5 đo bốn tệp chép lại của hai mốc: mỗi tệp đổi đúng trong cửa sổ của mốc nêu nó, và là bốn tệp duy nhất
  của khối chép đổi giữa hai thẻ.
- **Đổi hành vi mặc định, không khoá tắt — mục trong hợp đồng chặn PASS**: lượt chấm còn mục trong hợp đồng mức vừa hoặc thấp
  ra `PENDING-JUDGMENT`, không tự sang `machine-cleared`. Kit đếm 14/12: **13/170** hồ sơ `PASS` của Inventory còn mục như thế;
  đếm lại 16/12 trên merge-base `83c53424` theo cùng cách đọc (mục dưới «Trong hợp đồng» của `review-findings.md`, báo cáo
  `PASS`): **14/170** — thêm `nang-kit-3-7-0` ký 10/12. Hồ sơ đã ký không bị đánh giá lại; vòng sau gộp có mục như thế dừng
  ở Cổng Bằng chứng. Vẽ thẻ Cổng Bằng chứng của 178 hồ sơ đã ký bằng hai kit
  (16/12, merge-base `83c53424`): 166 thẻ giống từng byte; 12 thẻ, đều của hồ sơ máy đã thông, khác đúng ở hai khối mới — 9
  thẻ thêm khối «Điều kiện của PASS» (thay dòng «N eval mang kết quả từ lượt trước»), 3 thẻ thêm khối «Trong hợp đồng — còn 1
  lỗi chờ anh quyết» (`bring-out-claude-design`, `lint-bo-qua-thu-muc-ngoai-git`, `roadmap-merge-driver`). Phán quyết không thẻ
  nào đổi. AC-7 ghim đúng 12 thẻ ấy.
- **Ba khoá tuỳ chọn** (`tep_chu_ho_so`, `feature_loop.eval_blank_env`, `dev_server.login`), trường eval `chay_rieng`, khoá
  `feature_loop.suite_long_running` của 3.8.0: không bật, không khai (AC-11). Ghi chú phát hành gợi ý Inventory khai
  `tep_chu_ho_so: [so-do-vong.json]` và `eval_blank_env: [DATABASE_URL]`; đó là việc của PR riêng khi chủ kho gọi tên.
- **`feature_loop.review_skill`**: ghi chú 3.9.0 nói Inventory «cần một dòng cấu hình» trỏ `.claude/skills/review-change`.
  Khoá không mới nhưng đổi lượt chấm của mọi vòng sau (làn soát của kho, lưới trước-gộp đòi làn ấy) — Hỏi-3.

## Câu hỏi cho chủ kho

- **Hỏi-1 — áp bản vá `KIT_TAG`**: máy khuyên anh áp ngay trên nhánh này sau khi duyệt (một dòng lệnh, máy in sẵn), để lượt
  chấm đo `ci.yml` thật. Lối khác: áp trên PR sau khi đẩy — hồ sơ hoá cũ (`stale_scope: paths`, E3, E8, E9 đọc `ci.yml`), thêm
  một làn ghim lại trước khi gộp.
- **Hỏi-2 — chấm ở đâu**: đợt `macbook` nghỉ (`cho-tiep-tuc` từ 14/12) nên móc `chan-s4` chặn đường nền và lượt chấm trong thư
  mục kho. Máy khuyên chấm từ một bản chép ngoài kho (`~/dev/onehub-inventory-cham-nk390`), như PR #102–#104, #114, #120; bản
  chép do anh xoá sau. Lối khác: chờ đợt chạy lại và xin lượt như dãy thường. Bản chép dựng bằng `git clone` từ GitHub
  (`origin` trỏ `phanlemanh/onehub-inventory`), lấy nhánh của vòng đã đẩy, `git fetch origin` ngay trước lượt chấm: mọi phép đo
  so với `origin/main`, và E11 hỏi GitHub lượt CI của đầu nhánh. Phép đo tự kiểm điều này (`kit.mjs`): `origin` không trỏ
  GitHub, hoặc `origin/main` chậm hơn nhánh chính trên GitHub, thì dừng với thông điệp gọi tên. Lượt chấm nặng (make check,
  dựng 178 thẻ hai lần) đi vòng khoá máy của đợt `macbook`: anh gõ lệnh cho đợt chạy tiếp giữa chừng thì hai lượt nặng chung
  máy — nên đây là câu anh quyết cho riêng hàng này, không theo tiền lệ.
- **Hỏi-3 — `review_skill`**: máy khuyên để PR riêng ngay sau khi PR này gộp (nâng kit trước, bật sau; giữ PR nâng một mục
  đích). Lối khác: thêm dòng vào chính PR này — lượt chấm của vòng này chạy làn soát `review-change`.

## Tiêu chí và phép đo

Mười một tiêu chí theo khuôn của `nang-kit-3-7-0`, phép đo chuyển từ `rang/` của hồ sơ ấy sang cặp thẻ `v3.7.0` → `v3.9.0`:
AC-1 dòng ref (E1) · AC-2 thẻ và bản gói (E2) · AC-3 dòng `KIT_TAG` và bản vá (E3) · AC-4 kiểm bản cài (E4) · AC-5 tệp kit đổi,
lớp chép CI, lệnh executor (E5) · AC-6 cổng trước-gộp trên merge-base và HEAD bằng hai kit (E6) · AC-7 thẻ Cổng Bằng chứng
của hồ sơ đã ký bằng hai kit, thẻ được phép khác gọi tên (E7) · AC-8 cổng trên nhánh bằng kit `KIT_TAG` (E8, E11 — máy này có
`gh` nên E11 chạy thật trên lượt CI của đầu nhánh) · AC-9 `make check` (E9) · AC-10 cặp hai chiều của mọi phép đo (E10) ·
AC-11 sổ khoá, bộ đọc khoá, gói đợt, luật phủ cả kho (E12, E13, E14).

## Ngoài phạm vi

Cài hay cập nhật plugin trên máy nào; bật bất kỳ khoá tuỳ chọn nào; sửa gói đợt, `governance/`, kho kit; vẽ lại thẻ hay ghim
lại hồ sơ đã ký; gộp PR (chủ kho ký kèm lời gộp).
