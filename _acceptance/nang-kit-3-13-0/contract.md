---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.12.0 lên v3.13.0 và ghim công cụ design-assembly ở v0.145.0; không khai khoá mới nào
slug: nang-kit-3-13-0
owner: Manh Phan
risk_tier: T3
surfaces: [config, docs]
status: implemented
approved_by: Manh Phan
approved_at: 2027-01-02
design_doc: docs/superpowers/specs/2027-01-01-nang-kit-3-13-0-design.md
---

# Acceptance Contract: nang-kit-3-13-0

## Context

Danh sách tệp của kho dài 1.036.587 byte ở `main` `6fc67dca7`, và sắp vượt 1.048.576 byte (1 MiB). Vượt mức ấy thì bước kiểm trước thẻ của
kit `v3.12.0` dừng giữa chừng. Bản `v3.13.0` vá đúng chỗ đó. Chủ kho cho nâng lúc 22:03 ngày 01/01/2027: «nâng Inventory lên 3.13.0 khi có thẻ».

Vòng này đổi hai tệp ngoài hồ sơ: `.claude/settings.json` (thuộc `t3_paths`, nên vòng là T3) và dòng `KIT_TAG` của việc `gate` trong
`.github/workflows/ci.yml`. Máy không ghi `.github/workflows/`: bản vá một dòng nằm trong hồ sơ, chủ kho áp (Hỏi-1). Cùng tệp cài đặt, chợ
design-assembly được ghim ở `v0.145.0`, đúng bản kho đang mang, để một lần cập nhật chợ không tự kéo bản mới hơn về máy.

**Thẻ đã có** từ 22:36 ngày 01/01/2027, sau khi phần lớn hồ sơ đã soạn, và trỏ đúng nội dung đã đọc: commit
`9db540a4b172284b8b05b51456e52776aa70d3a9`, cây `plugins/` `720dfc53e10f95395793050d4d43d369270c6440`. Hai dòng ghim ở `.claude/settings.json` và dòng ở
tệp CI chỉ đổi sau khi chủ kho duyệt phạm vi. Thẻ bị dời sang nội dung khác thì phép đo đỏ, hồ sơ được soạn lại và trình lại Cổng Phạm vi.

Nguồn: mục `## 3.13.0` của `CHANGELOG.md` kho kit; tiền lệ `_acceptance/nang-kit-3-12-0/` (PR #486).

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với danh sách plugin của kit ở
  `v3.13.0`, Then bản ở HEAD đúng bằng bản kia cộng hai chỗ sửa: `ref` của chợ `delivery-loop` từ `v3.12.0` thành `v3.13.0`, và chợ
  `design-assembly` có thêm `"ref": "v0.145.0"`; không dòng nào khác đổi, kể cả phần quyền; các plugin `…@delivery-loop` đang bật đúng bằng sáu
  plugin của kit ở thẻ ấy.
- AC-2: Given hai kho `phanlemanh/delivery-loop` và `phanlemanh/design-assembly` trên GitHub, When hỏi hai thẻ rồi đọc nội dung kit, Then
  `v3.13.0` trỏ `9db540a4b172284b8b05b51456e52776aa70d3a9`, cây `plugins/` là `720dfc53e10f95395793050d4d43d369270c6440`, năm plugin mang bản `3.13.0`
  và `diagram-design` giữ `3.0.0`; `v0.145.0` trỏ `8e23150313365cb6a6bc112d04a7c5f941023101` và là bản ghi ở `design/tool-stamp.json`.
- AC-3 (theo Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `ci-kit-tag.patch` của hồ sơ, When so hai bản, Then chúng
  khác nhau đúng một dòng, `KIT_TAG: v3.12.0` thành `KIT_TAG: v3.13.0` trong việc `gate`, và áp bản vá lên bản ở merge-base cho đúng bản ở HEAD.
- AC-4: Given một bản kéo kit có thẻ `v3.13.0`, When chạy `kiem-ban-cai.mjs --ref v3.13.0` lấy từ chính thẻ, với cấu hình Claude cô lập,
  Then lệnh thoát 0 và dòng tổng kết là `ĐẠT <n>/<n> — v3.13.0 (9db540a4) cài đúng tag` với n > 0.
- AC-5: Given kit ở `v3.12.0` và ở `v3.13.0`, When so hai cây `plugins/` và đọc việc `gate` cùng các lệnh kho gọi vào kit, Then đúng 39 tệp
  đổi; trong 14 tệp lệnh đổi của hai gói `acceptance-gate` và `feature-loop`, phần thêm duy nhất là chỗ chứa đầu ra của git; 42 tệp mà kit
  dặn kho chép cho CI, gồm cổng trước-gộp, trùng từng byte và kho không giữ bản chép nào; việc `gate` kéo `refs/tags/$KIT_TAG` và chạy
  cổng của chính bản kéo; bốn tệp kit mà lệnh của kho gọi trùng từng byte.
- AC-6: Given một bản sao của `main` có danh sách tệp dưới 1 MiB, rồi chính nó sau khi thêm tệp cho danh sách vượt 1 MiB, When chạy bước kiểm
  trước thẻ (`pr-san-sang.mjs --chi-xet`) của hai kit cho một hồ sơ đã ký, Then ở danh sách ngắn hai kit trả lời như nhau; ở danh sách dài
  `v3.12.0` dừng với mã 3 và `ENOBUFS`, còn `v3.13.0` trả lời đúng như ở danh sách ngắn; cổng trước-gộp của `v3.13.0`, chạy lại mọi hồ sơ, nói
  cùng một tập dòng ở hai danh sách.
- AC-7: Given kit theo `KIT_TAG` của `ci.yml` ở HEAD, When chạy `pre-merge-check.sh . --base origin/main` như CI chạy, và đọc nhật ký việc
  `gate` của lượt CI trên đầu nhánh PR, Then kit chạy là `v3.13.0` và `rules ran` lớn hơn 0; trước chữ ký có ít nhất một dòng `VIOLATION` và mọi
  dòng ấy gọi tên hồ sơ này; sau chữ ký cùng lệnh có 0 dòng `VIOLATION` (đo ở S5; phép đo tự đọc chữ ký). (cross-layer)
- AC-8: Given mỗi phép đo ở thư mục `rang/` của hồ sơ này, When chạy nó với vật lành rồi với một bản đã phá đúng điều nó canh, Then
  vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`; thiếu điều kiện để đo (chưa có thẻ, chưa có lượt
  CI xong) thì phép đo nói «chưa đo được» và thiếu gì.

## Coverage

Phủ theo tệp chạm và bên đọc; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json`, hai chợ (bên đọc: Claude Code khi mở phiên) | AC-1 |
| Hai thẻ trên GitHub | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-7 |
| Bản cài sạch của thẻ | AC-4; bản cài trên máy: việc trên mỗi máy ở Notes |
| 14 tệp lệnh đổi của hai gói nghiệm thu và vòng lặp | AC-5; hành vi trên danh sách dài: AC-6 chỉ đo bước kiểm trước thẻ; các lệnh còn lại: Known limit (5) |
| 20 tệp đổi của gói Điều phối (README, hai lệnh, 17 tệp dưới `scripts/`) | Ngoài tiêu chí: dòng sổ `descope`; Known limit (2) |
| 5 tệp `plugin.json` (số bản) | AC-2 |
| Cổng trước-gộp, bộ kiểm lại bằng chứng, lệnh kho gọi vào kit | AC-5 (trùng từng byte), AC-6 (cổng trên danh sách dài), AC-7 |
| Phép đo của hồ sơ | AC-8 |
| `make check`, `build`, `e2e` | Bộ kiểm chung của lượt chấm (`feature_loop.suite_keys`) |

## Out of scope

- Nâng design-assembly lên bản mới hơn 0.145.0.
- Khai khoá nào ở `_acceptance/config.yaml`. `feature_loop.eval_blank_env` còn thiếu từ trước, không thuộc bản này; khai nó đổi môi trường
  của mọi phép đo đã ký nên đi riêng.
- Sửa `governance/`, kho kit, gói đợt; ghim lại hay vẽ lại thẻ của hồ sơ đã ký.
- Nâng bản cài trên máy, dừng hay chạy lại bộ phát lịch: việc trên mỗi máy ở Notes, phiên điều phối làm.
- Gộp PR khi chưa có chữ ký kèm lời gộp của chủ kho.

## Notes

- **Kit trên MacBook Pro chuyển trước khi gộp**, theo lời riêng của chủ kho lúc 3:53 ngày 02/01/2027 («Cho phép»), khi giám sát báo máy trống.
  Ngay sau đó làm bước 2 và 3 dưới đây cho máy ấy. Mac Studio làm cả bốn bước sau khi gộp.
- **Việc trên mỗi máy, đúng thứ tự, lúc không lượt chấm nào chạy:**
  1. Nâng sáu gói kit lên đúng thẻ `v3.13.0` trên **mọi** máy làm việc với kho, rồi chạy `kiem-ban-cai.mjs --may --ref v3.13.0`. Kiểm: mỗi máy
     in `ĐẠT`. Trước khi nâng, lệnh này đỏ là đúng. Máy đã nâng sớm theo lời riêng của chủ kho thì chỉ chạy lại phép kiểm.
  2. **Dừng** bộ phát lịch của đợt đang chạy (`dung`) rồi **chạy lại** (`chay`), để lõi mới vào thư mục đợt. Chỉ nối lại đợt khi bộ phát lịch
     còn sống thì lõi cũ vẫn chạy. Kiểm: lệnh `tien-do` của đợt in khối tiến độ; in «đợt này chạy lõi bản trước» là chưa xong.
  3. **Mở lại các phiên dãy.** Phiên mở từ trước giữ kit cũ tới khi mở lại. Kiểm: mỗi dãy báo số bản kit đang nạp là 3.13.0.
  4. Mỗi dãy lấy nhánh chính về. Kiểm: nhánh của dãy chứa commit gộp của PR này.
- **Danh sách tệp có thể vượt 1 MiB ngay trong vòng này**, khi các PR đứng trước vào `main`. Khi ấy bước kiểm trước thẻ của bản đang cài dừng mã 3.
  Lối xử đã định: chạy đúng bước ấy, chỉ đọc, từ bản kéo `v3.13.0` mà AC-2 đã chứng. Không hạ chốt nào khác.
- Cách lùi: một PR đảo hai chỗ ghim kit về `v3.12.0` (`ci.yml` do chủ kho áp), rồi lặp bốn bước trên với `v3.12.0`. Không có dữ liệu hay khoá
  nào phải trả lại. Khi danh sách tệp đã vượt 1 MiB thì lùi là nhận lại đúng lỗi này.
- Known limits (khai trước):
  - (1) Phần «sau chữ ký, 0 VIOLATION» của AC-7 chỉ đo được sau Cổng Bằng chứng.
  - (2) Ba lệnh mới của gói Điều phối (`tien-do`, `cho`, `cho-xong`) không có tiêu chí ở đây: kit đã chấm và ký chúng, và chúng chỉ chạy
    trong đợt có lõi mới.
  - (3) Lượt chấm của chính hồ sơ này chạy bằng kit đang cài trên máy: `v3.12.0`, hoặc `v3.13.0` khi chủ kho đã cho nâng máy ấy trước. Báo cáo ghi
    đúng bản đã chạy.
  - (4) Kit tự khai hai chỗ chưa vá cho kho rất lớn: bước chặn lộ trình khi riêng `_acceptance/` vượt 1 MiB (kho chưa bật `lo_trinh.chan`), và dải
    tóm tắt hồ sơ khi nhánh chính có khoảng 25 nghìn commit.
  - (5) Trong 14 tệp lệnh đổi, chỉ bước kiểm trước thẻ được chạy trên danh sách dài ở đây. Phần còn lại dựa vào phép so nội dung (AC-5) và bài kiểm của kit.
