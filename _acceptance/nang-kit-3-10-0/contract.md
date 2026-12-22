---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.9.0 lên v3.10.0 (mốc H) — ở chợ của phiên và ở việc gate của CI; nhận phần kho tiêu thụ, không bật khoá nào
slug: nang-kit-3-10-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-19
design_doc: docs/superpowers/specs/2026-12-19-nang-kit-3-10-0-design.md
---

# Acceptance Contract: nang-kit-3-10-0

## Context

Mốc H của `phanlemanh/delivery-loop` (thẻ có chú thích `fbdee7d5`, bóc tới `526cad2b`, cắt 19/12) chỉ tính là «được kho nhận»
khi một commit trên nhánh chính của Inventory kéo kit ở thẻ `v3.10.0`. Chủ kho giao 19/12 ở phiên giám sát G. Phiên G đã cài
3.10.0 trên ba máy của đợt studio và lõi đợt đã lên 3.10.0; kho còn ghim `v3.9.0` ở `.claude/settings.json` (thuộc `t3_paths`,
nên vòng là T3) và ở `KIT_TAG` của việc `gate` trong `.github/workflows/ci.yml`. Máy không ghi `.github/workflows/`: bản vá một
dòng nằm trong hồ sơ, chủ kho áp (Hỏi-1). Vòng chạy trên Mac Studio trong lúc đợt `studio` chạy: đường nền và lượt chấm xin qua
lõi đợt, sau khi phiên giám sát G xếp.

Lõi `acceptance-gate` đổi đúng ba tệp giữa hai thẻ (số bản và hai tệp hộp thư); mọi tệp cổng trước-gộp, thẻ và sổ khoá đọc
trùng từng byte. Inventory không khai `tin_hieu`, nên lớp chép CI của mốc không áp.

Source input: lời giao của phiên giám sát G (19/12); mục `## 3.10.0` của `CHANGELOG.md` ở thẻ `v3.10.0`; tiền lệ
`_acceptance/nang-kit-3-9-0/` (PR #331).

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở thẻ `v3.10.0`, Then hai bản khác nhau đúng một dòng — `"ref": "v3.9.0"` thành
  `"ref": "v3.10.0"` của chợ `delivery-loop` — và các khoá `…@delivery-loop` đang bật đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.10.0` (bóc tới commit) và đọc `plugin.json` của sáu
  plugin ở commit ấy, Then thẻ trỏ `526cad2b111ef9b4fa1ae62f639e7c15d25ee572`, năm plugin mang bản `3.10.0` và
  `diagram-design` giữ `3.0.0`.
- AC-3 (theo Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-10-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng — `KIT_TAG: v3.9.0` thành `KIT_TAG: v3.10.0` trong việc `gate` — và áp
  bản vá lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD.
- AC-4: Given một bản kéo kit có thẻ `v3.10.0`, When chạy `kiem-ban-cai.mjs --ref v3.10.0 --root <bản kéo>` lấy từ chính thẻ,
  với cấu hình Claude cô lập, Then lệnh thoát 0 và dòng tổng kết là `ĐẠT <n>/<n> — v3.10.0 (526cad2b) cài đúng tag` với n > 0.
- AC-5: Given kit ở hai thẻ `v3.9.0`, `v3.10.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/`
  giữa hai thẻ, đọc khối `INIT-CI-COPY-LIST` ở hai thẻ, đọc việc `gate` ở HEAD và các lệnh executor ghép vào gốc kit, Then tệp
  đổi đúng 22 tệp của ma trận; của lõi `acceptance-gate` chỉ có `plugin.json`, `scripts/hop-thu/cau-hinh.mjs`,
  `scripts/hop-thu/hinh-dang.mjs` — `scripts/pre-merge-check.sh`, `lib/**`, `scripts/gate-card.js`, `scripts/so-khoa.cjs` trùng
  từng byte; khối chép của hai thẻ như nhau (41 mục) và hai tệp hộp thư trong đó mang nhãn `[only-if-declared: tin_hieu]`;
  `_acceptance/config.yaml` không có khoá `tin_hieu` ở bất kỳ mức nào; kho không giữ tệp nào trùng tên đích của khối; việc
  `gate` kéo `refs/tags/$KIT_TAG` và chạy `pre-merge-check.sh` của chính bản kéo; mọi lệnh executor chạy tệp dưới `scripts/`
  hay `lib/` của lõi đều có ở `v3.10.0` và trùng byte với `v3.9.0`; và (khép kín của lõi) trên nhánh ở HEAD, `pre-merge-check.sh . --base
  origin/main` và `gate-card.js` của hồ sơ này chạy bằng ba bản kit — `v3.9.0` trọn, `v3.10.0` trọn, `v3.10.0` chỉ còn
  `plugins/acceptance-gate` — in cùng một tập dòng `OK`/`VIOLATION` với `rules ran` > 0, và ba thẻ trùng từng byte.
- AC-6: Given hồ sơ này ở HEAD và một phiên không thuộc dãy nào của đợt (`trong-dot.mjs` không in gì), When chạy `s4-args.mjs`
  của `feature-loop` ở thẻ `v3.9.0` rồi `v3.10.0` trên cùng cây, Then hai tệp args trùng nhau sau khi bỏ các trường mang giờ
  hay đường gói (`invokedAt`, `personasPath`, `templatePath`, `toolKillRule` theo đường), và không tệp nào có khoá `mayPhuS4`; và khối `MAY-PHU-S4` của `acceptance-verify.js` ở `v3.10.0` — chạy thật trong một ngữ cảnh dựng với args không có
  `mayPhuS4` — trả lệnh giao tác tử đúng bằng lệnh không bọc và không thêm trường `may_chay`, còn phần khác của tệp so với
  `v3.9.0` chỉ là khối ấy và các dòng gọi nó.
- AC-7: Given ba gói đợt `docs/plan/*/dieu-phoi.config.json` ở HEAD, When kiểm từng gói bằng bộ kiểm cấu hình của `dispatch`
  ở thẻ `v3.9.0` và `v3.10.0`, Then mọi gói qua cả hai thẻ, và không gói nào khai `may_phu` dạng danh sách hay khoá `loai`.
- AC-8: Given kit theo `KIT_TAG` của việc `gate` trong `ci.yml` ở HEAD và nhánh ở HEAD, When chạy `pre-merge-check.sh .
  --base origin/main` như CI chạy, và đọc nhật ký việc `gate` của lượt CI trên đầu nhánh PR, Then kit chạy là `v3.10.0`, đầu
  ra có dòng `pre-merge-check: rules ran=<r>` với r > 0, trước chữ ký có ít nhất một dòng `VIOLATION` và mọi dòng gọi tên hồ sơ
  `nang-kit-3-10-0`; sau chữ ký cùng lệnh 0 dòng `VIOLATION` (đo ở S5 bằng `gate-branch --signed`). (cross-layer)
- AC-9: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0.
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-10-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng
  điều nó canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json` — chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1 |
| Thẻ `v3.10.0` và sáu `plugin.json` | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-8 |
| Bản cài sạch của thẻ — các mục của `kiem-ban-cai` | AC-4; bản `--may` trên ba máy đợt: phiên G đã chạy, ngoài hồ sơ |
| Lõi `acceptance-gate`: ba tệp đổi, mọi tệp cổng và thẻ trùng byte; lệnh executor của kho | AC-5 |
| Cổng và thẻ chỉ đọc tệp của lõi (bản kit chỉ còn lõi cho cùng lời phán, cùng thẻ) | AC-5 (khép kín) |
| Lớp chép CI: hai tệp hộp thư `[only-if-declared: tin_hieu]`, khối `INIT-CI-COPY-LIST` 41 mục | AC-5 |
| Cổng trước-gộp trên hồ sơ cũ và thẻ Cổng Bằng chứng của hồ sơ đã ký | AC-5 (lõi trùng byte và khép kín) — dòng sổ «không chạy lại cổng và thẻ bằng hai kit» |
| `feature-loop`: `s4-args.mjs` ngoài đợt | AC-6 |
| `feature-loop`: `acceptance-verify.js` không bọc suite khi args không có `mayPhuS4` | AC-6 |
| `feature-loop`: `acceptance-verify.js` bọc suite khi có `mayPhuS4` | Ngoài tiêu chí — dòng sổ `descope`; Known limit (2) |
| `dispatch`: bộ kiểm hình dạng gói đợt | AC-7 |
| `dispatch`: lệnh bọc máy phụ, chẩn đoán lệnh chờ, bộ phát lịch nhiều khe | Ngoài tiêu chí — dòng sổ `descope`; Known limit (2) |
| Việc `gate` của CI trên chính nhánh này | AC-8 |
| Bộ kiểm của kho | AC-9 |
| Phép đo của hồ sơ | AC-10 |

### Ma trận tệp đổi (`git diff --name-only v3.9.0 v3.10.0 -- plugins/`, 22 tệp)

| Tệp | Bên đọc trong kho | Tiêu chí hoặc lý do |
| --- | --- | --- |
| `acceptance-gate/.claude-plugin/plugin.json` | phiên (bản gói) | AC-2 |
| `acceptance-gate/scripts/hop-thu/cau-hinh.mjs` | không — chỉ khi kho khai `tin_hieu` | AC-5 |
| `acceptance-gate/scripts/hop-thu/hinh-dang.mjs` | không — chỉ khi kho khai `tin_hieu` | AC-5 |
| `dispatch/.claude-plugin/plugin.json` | phiên | AC-2 |
| `dispatch/README.md` | không (tài liệu) | Ngoài phạm vi |
| `dispatch/scripts/cau-hinh.mjs` | bộ kiểm gói đợt | AC-7 |
| `dispatch/scripts/hinh-dang.mjs` | bộ kiểm gói đợt | AC-7 |
| `dispatch/scripts/chan-doan.mjs` | lõi đợt đang chạy (ngoài git) | Known limit (2) |
| `dispatch/scripts/ghi.mjs` | lõi đợt đang chạy | Known limit (2) |
| `dispatch/scripts/hook-chan-s4.mjs` | móc chặn lượt nặng của phiên trong đợt | Known limit (2) |
| `dispatch/scripts/lich.mjs` | bộ phát lịch của đợt | Known limit (2) |
| `dispatch/scripts/mau/LUAT.md` | LUAT mẫu khi mở đợt mới | Ngoài phạm vi (không mở đợt mới) |
| `dispatch/scripts/may-phu.mjs` | lệnh bọc máy phụ | Known limit (2) |
| `dispatch/scripts/phat-lich.mjs` | bộ phát lịch của đợt | Known limit (2) |
| `dispatch/scripts/the.mjs` | thẻ của đợt | Known limit (2) |
| `dispatch/scripts/tho.mjs` | `tho --json` mà `s4-args` đọc qua `trong-dot` | AC-6 (ngoài đợt), Known limit (2) |
| `dispatch/scripts/tiep-tuc.mjs` | nối lại đợt | Known limit (2) |
| `feature-loop/.claude-plugin/plugin.json` | phiên | AC-2 |
| `feature-loop/scripts/s4-args.mjs` | lượt chấm của mọi vòng | AC-6 |
| `feature-loop/workflows/acceptance-verify.js` | lượt chấm của mọi vòng | AC-6 |
| `knowledge/.claude-plugin/plugin.json` | phiên | AC-2 |
| `roadmap/.claude-plugin/plugin.json` | phiên | AC-2 |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy nào; sửa `~/.claude/`; đọc `.env*`.
- Đổi `may_phu` sang danh sách hay khai `loai` trong gói đợt của kho; sửa cấu hình đợt đang chạy ở `.acceptance-runs/`.
- Khai `feature_loop.review_skill` (PR riêng theo Hỏi-3 của 3.9.0).
- Vẽ lại thẻ hay ghim lại hồ sơ đã ký; sửa `governance/`, kho delivery-loop.
- Gộp PR khi chưa có chữ ký kèm lời gộp của chủ kho.

## Notes

- Known limits (khai trước): (1) Phần «sau chữ ký, 0 VIOLATION» của AC-8 chỉ đo được sau Cổng Bằng chứng. (2) Đường bộ suite
  chạy ở máy phụ (`mayPhuS4`, `may_chay`), lệnh bọc máy phụ gửi đúng đường gói và chẩn đoán lệnh chờ bọc lại không có tiêu chí
  riêng: chúng chỉ chạy trong đợt có máy phụ nhận đơn `s4`; ca kiểm của kit (#153, #154) và đợt studio trên M6-01 là phép thử
  thật. (3) Hồ sơ đo kit theo thẻ trên bản kéo cô lập, không đo bản cài của máy.
- Nơi chạy (phiên giám sát G, 19/12): đường nền chạy trên Mini M6 qua Bàn M6, ngoài khoá kit, vì Studio đang có hai lượt
  chấm; lượt chấm S4 do G xếp sau các lượt đang chờ. Phiên chấm không ghi danh dãy nào của đợt, nên `trong-dot.mjs` không in gì
  và E6 đo đúng đường «ngoài đợt»; E6 tự dừng thoát 2 nếu phiên thuộc một dãy.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit với ma trận.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: Báo cáo lượt chấm vòng 3 đầu tiên ghi hai phép đo là hỏng do mã, trong khi thực ra máy chấm chưa đo được.
  - Ngoài-2: Lượt chấm vòng 3 đầu tiên chưa đo được gì về mã mà vẫn bị tính như mã đã hỏng, chiếm một suất trong trần ba lượt.
  - Ngoài-3: Thẻ Lối ra của vòng 3 bảo quay lại sửa mã và nêu lý do khuyến nghị không đúng; thẻ ấy đã thôi hiệu lực.
  - Ngoài-4: Dòng lý do trên thẻ ký có thể hiện chữ kỹ thuật thô thay vì một câu dễ đọc.
  - Ngoài-6: Báo cáo vòng 2 ghi bộ thử trình duyệt hỏng hẳn, trong khi thực ra nó bị cắt vì chạy quá giờ.
  - Ngoài-8: Phần ghi chú của hồ sơ còn tả cách đo cũ, còn sổ quyết định tả cách đo mới.
  - Ngoài-9: Phép đo cấu hình đang đúng, nhưng chạy trên một bản sao khác thì có thể so sai cây.
  - Ngoài-10: Hai bài thử hai chiều dùng dòng kết quả tự viết mà công cụ thật không in ra, nên chưa chứng hết đầu ra hỏng.
  - Ngoài-11: Phép kiểm cổng CI chạy đúng bản kit theo thẻ chỉ nhìn chuỗi chữ có mặt, chưa chứng được liên hệ giữa chúng.
