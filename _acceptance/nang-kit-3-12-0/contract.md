---
schema_version: 1
feature: Nâng kit nghiệm thu từ delivery-loop v3.10.0 lên v3.12.0 ở chợ của phiên và ở việc gate của CI; không khai khoá nào
slug: nang-kit-3-12-0
owner: Manh Phan
risk_tier: T3
surfaces: [config]
status: draft
approved_by:
approved_at:
design_doc: docs/superpowers/specs/2026-12-31-nang-kit-3-12-0-design.md
---

# Acceptance Contract: nang-kit-3-12-0

## Context

Đợt mới của Inventory mở ngày 01/01/2027. Kho còn ghim kit `v3.10.0` ở `.claude/settings.json` (thuộc `t3_paths`, nên vòng là T3)
và ở `KIT_TAG` của việc `gate` trong `.github/workflows/ci.yml`. Vòng này đổi hai chỗ ghim ấy sang `v3.12.0` để kho nhận
hai bản 3.11.0 và 3.12.0 trước khi đợt mở. Máy không ghi `.github/workflows/`: bản vá một dòng nằm trong hồ sơ, chủ kho áp (Hỏi-1).

Thẻ `v3.12.0` phải trỏ commit `5d38d52f57874e8d8fc9f24f7539c14d1931a7bf`, cây `plugins/` `462c6d1deaf4d166ed0a0fffddde47034bcc4c75`: đó là
commit gộp PR phát hành của kit, đã đọc lúc soạn. Hợp đồng chỉ nói về nội dung ấy. Thẻ trỏ nội dung khác, hay quá 19:00 ngày 31/12/2026 mà
chưa có thẻ (đích đổi sang `v3.11.0` theo lời chủ kho), thì hồ sơ được soạn lại và trình lại Cổng Phạm vi.

Khác lần nâng trước, cổng trước-gộp và thẻ có đổi mã, nên hồ sơ so lời phán của hai kit trên mọi hồ sơ cũ.

Source input: lời giao «Làm gói này» của chủ kho (31/12); mục `## 3.11.0` và `## 3.12.0` của `CHANGELOG.md` kho kit; tiền lệ
`_acceptance/nang-kit-3-10-0/` (PR #374).

## Criteria

- AC-1: Given `.claude/settings.json` ở HEAD và ở `git merge-base HEAD origin/main`, When so hai bản và so với
  `.claude-plugin/marketplace.json` của kit ở `v3.12.0`, Then hai bản khác nhau đúng một dòng, `"ref": "v3.10.0"` thành `"ref": "v3.12.0"`
  ở chợ `delivery-loop`, và các khoá `…@delivery-loop` đang bật đúng bằng tập sáu plugin của chợ ở thẻ ấy.
- AC-2: Given kho `phanlemanh/delivery-loop` trên GitHub, When hỏi thẻ `v3.12.0`, bóc tới commit rồi đọc cây `plugins/` và `plugin.json` của
  sáu plugin, Then thẻ trỏ `5d38d52f57874e8d8fc9f24f7539c14d1931a7bf`, cây `plugins/` là `462c6d1deaf4d166ed0a0fffddde47034bcc4c75`, năm plugin mang bản
  `3.12.0` và `diagram-design` giữ `3.0.0`.
- AC-3 (theo Hỏi-1): Given `.github/workflows/ci.yml` ở HEAD và ở merge-base, và `_acceptance/nang-kit-3-12-0/ci-kit-tag.patch`,
  When so hai bản, Then chúng khác nhau đúng một dòng, `KIT_TAG: v3.10.0` thành `KIT_TAG: v3.12.0` trong việc `gate`, và áp bản vá
  lên `ci.yml` của merge-base cho đúng `ci.yml` của HEAD.
- AC-4: Given một bản kéo kit có thẻ `v3.12.0`, When chạy `kiem-ban-cai.mjs --ref v3.12.0 --root <bản kéo>` lấy từ chính thẻ, với cấu
  hình Claude cô lập, Then lệnh thoát 0 và dòng tổng kết là `ĐẠT <n>/<n> — v3.12.0 (5d38d52f) cài đúng tag` với n > 0.
- AC-5: Given kit ở `v3.10.0` và ở `v3.12.0`, cây ở HEAD và `_acceptance/config.yaml`, When liệt tệp đổi dưới `plugins/` giữa hai thẻ,
  đọc khối `INIT-CI-COPY-LIST`, việc `gate` và các lệnh executor ghép vào gốc kit, Then tệp đổi đúng bằng 47 hàng của ma trận dưới
  đây, 14 tệp thuộc lõi; khối chép thêm đúng một mục là `lib/khoa-mac-dinh.cjs` (41 thành 42); kho không giữ tệp nào của khối và không khai
  `tin_hieu`; việc `gate` kéo `refs/tags/$KIT_TAG` và chạy cổng của chính bản kéo; bốn tệp kit mà lệnh executor của kho gọi trùng từng
  byte giữa hai thẻ.
- AC-6: Given `_acceptance/config.yaml` và ba gói đợt `docs/plan/*/dieu-phoi.config.json` ở HEAD, When đọc năm khoá «vắng thì bật» bằng
  bộ đọc của `v3.12.0` và kiểm từng gói đợt bằng bộ kiểm của hai thẻ, Then `repin_retry` là `1`, `red_on_base` là `true`,
  `suites_after_evals` là `true`, `stale_scope` là `paths`, đều do kho khai; `cung_luot_khi_vat_khong_doi` là `true` do mặc định và là
  khoá duy nhất như vậy; `_acceptance/config.yaml` không đổi so với merge-base; mọi gói đợt qua cả hai bộ kiểm và không gói nào khai
  `suc_khoe.dot_dung_phut`.
- AC-7: Given kit ở `v3.10.0`, ở `v3.12.0`, và bản `v3.12.0` chỉ còn `plugins/acceptance-gate`, When chạy `pre-merge-check.sh` với
  `--recheck-all` trên merge-base bằng hai kit trọn, rồi trên HEAD bằng cả ba bản, và dựng thẻ của hồ sơ này bằng cả ba bản, Then trên
  merge-base hai kit in cùng một tập dòng `OK`/`VIOLATION`, `rules ran` > 0 và số hồ sơ `OK` như nhau; trên HEAD ba bản in cùng một tập
  dòng; ba thẻ trùng từng byte (hồ sơ ở trạng thái của HEAD, sổ chạy không có dòng `khong_so`).
- AC-8: Given hồ sơ này ở HEAD trong hai bản clone không thuộc đợt nào, một bản có nhánh `main` cục bộ bằng `origin/main`, một bản có
  `main` chậm một commit, When chạy `s4-args.mjs` của `v3.10.0` rồi của `v3.12.0` với `--no-carry` trên từng bản, Then mọi lần thoát 0;
  ở bản thứ nhất, sau khi bỏ các trường mang giờ hay đường gói, hai tệp args như nhau trừ `mainBranchInfo` (tên nhánh chính máy chọn);
  ở bản thứ hai, `v3.10.0` lấy mốc so từ `main` cục bộ còn `v3.12.0` lấy từ `origin/main`.
- AC-9: Given kit theo `KIT_TAG` của `ci.yml` ở HEAD, When chạy `pre-merge-check.sh . --base origin/main` như CI chạy, và đọc nhật ký
  việc `gate` của lượt CI trên đầu nhánh PR, Then kit chạy là `v3.12.0`, đầu ra có `pre-merge-check: rules ran=<r>` với r > 0; trước chữ
  ký có ít nhất một dòng `VIOLATION` và mọi dòng ấy gọi tên hồ sơ `nang-kit-3-12-0`; sau chữ ký cùng lệnh có 0 dòng `VIOLATION` (đo ở
  S5 bằng `gate-branch --signed`). (cross-layer)
- AC-10: Given mỗi phép đo ở `_acceptance/nang-kit-3-12-0/rang/`, When chạy nó trên vật lành rồi trên một bản sao đã phá đúng điều nó
  canh, Then vật lành cho xanh và bản phá cho đỏ với thông điệp ghim trong `evals.yaml`.

## Coverage

Phủ theo tệp chạm và bên đọc của từng phần kit đổi; không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `.claude/settings.json`, chợ `delivery-loop` (bên đọc: Claude Code khi mở phiên) | AC-1 |
| Thẻ `v3.12.0` và sáu `plugin.json` | AC-2 |
| `KIT_TAG` của việc `gate` (bên đọc: CI của mọi PR) | AC-3, AC-9 |
| Bản cài sạch của thẻ | AC-4; bản cài trên máy: bước riêng, ngoài hồ sơ |
| Tệp kit đổi, lớp chép CI, lệnh executor của kho | AC-5 |
| Khoá đổi hành vi khi kho không khai; gói đợt của kho | AC-6 |
| Lời phán của cổng trên hồ sơ cũ; thẻ của hồ sơ này | AC-7 |
| Đầu vào của lượt chấm | AC-8 |
| Việc `gate` trên chính nhánh này | AC-9 |
| Phép đo của hồ sơ | AC-10 |
| Bộ kiểm của kho (`make check`, build, e2e) | Bộ kiểm chung của lượt chấm (`feature_loop.suite_keys`), không lặp thành tiêu chí |
| Lượt chấm: chấm lại, mang kết quả sang, đối chứng trên code cũ, báo cáo | Ngoài tiêu chí: dòng sổ `descope`; Known limit (2) |
| Đợt điều phối: gọi giám sát, đợt đứng, LUAT mẫu | Ngoài tiêu chí: dòng sổ `descope`; Known limit (3) |

### Ma trận tệp đổi (`git diff --name-only v3.10.0 v3.12.0 -- plugins/`, 47 tệp)

| Tệp | Bên đọc trong kho | Tiêu chí hoặc lý do |
| --- | --- | --- |
| `acceptance-gate/.claude-plugin/plugin.json` | phiên (số bản) | AC-2 |
| `acceptance-gate/commands/acceptance-init.md` | không: lệnh khởi tạo kho mới | Ngoài phạm vi |
| `acceptance-gate/lib/do-san-tren-nen.cjs` | lượt chấm (đối chứng trên code cũ) | Known limit (2) |
| `acceptance-gate/lib/khoa-mac-dinh.cjs` | cổng trước-gộp của CI, lượt chấm (đọc năm khoá) | AC-6, AC-7 |
| `acceptance-gate/lib/tep-lenh.cjs` | lượt chấm (tệp lệnh của phép đo) | Known limit (2) |
| `acceptance-gate/scripts/gate-card.js` | thẻ của mọi hồ sơ | AC-7 |
| `acceptance-gate/scripts/hop-thu/cau-hinh.mjs` | không: chỉ khi kho khai `tin_hieu` | AC-5 |
| `acceptance-gate/scripts/hop-thu/dot.mjs` | không: chỉ khi kho khai `tin_hieu` | AC-5 |
| `acceptance-gate/scripts/hop-thu/hinh-dang.mjs` | không: chỉ khi kho khai `tin_hieu` | AC-5 |
| `acceptance-gate/scripts/lenh-so-khoa.cjs` | lệnh sổ khoá do người gọi | AC-6 |
| `acceptance-gate/scripts/pre-merge-check.sh` | việc `gate` của CI | AC-7, AC-9 |
| `acceptance-gate/scripts/so-khoa.cjs` | lệnh sổ khoá do người gọi | AC-6 |
| `acceptance-gate/scripts/vung-phu-kho.cjs` | lượt chấm (đọc `paths`) | Known limit (2) |
| `acceptance-gate/skills/acceptance/references/evidence-report-template.md` | báo cáo của lượt chấm mới | Known limit (2) |
| `dispatch/.claude-plugin/plugin.json` | phiên (số bản) | AC-2 |
| `dispatch/README.md` | không (tài liệu) | Ngoài phạm vi |
| `dispatch/commands/open.md` | phiên mở đợt mới | Known limit (3) |
| `dispatch/commands/resume.md` | phiên nối lại đợt | Known limit (3) |
| `dispatch/scripts/cau-hinh.mjs` | bộ kiểm gói đợt | AC-6 |
| `dispatch/scripts/chan-doan.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/danh-thuc.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/dieu-phoi.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/dot.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/ghi.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/hang.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/hinh-dang.mjs` | bộ kiểm gói đợt | AC-6 |
| `dispatch/scripts/hoi.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/hook-cho-nguoi.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/mau/LUAT.md` | LUAT mẫu khi mở đợt mới | Known limit (3) |
| `dispatch/scripts/may-phu.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/may.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/phat-lich.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/tiep-tuc.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `dispatch/scripts/viec-cho.mjs` | lõi đợt (ngoài git) | Known limit (3) |
| `feature-loop/.claude-plugin/plugin.json` | phiên (số bản) | AC-2 |
| `feature-loop/scripts/carry-plan.mjs` | lượt chấm, làn ghim lại | Known limit (2) |
| `feature-loop/scripts/lib/cung-luot.mjs` | lượt chấm, làn ghim lại | Known limit (2) |
| `feature-loop/scripts/lib/lan-khoa.mjs` | lượt chấm, làn ghim lại (đọc khoá) | AC-8 |
| `feature-loop/scripts/lib/moc-mang-sang.mjs` | lượt chấm, làn ghim lại | Known limit (2) |
| `feature-loop/scripts/lib/vat-doi-sau-pin.mjs` | lượt chấm, làn ghim lại | Known limit (2) |
| `feature-loop/scripts/pr-san-sang.mjs` | lượt chấm, làn ghim lại | Known limit (2) |
| `feature-loop/scripts/repin-lane.mjs` | lượt chấm, làn ghim lại | Known limit (2) |
| `feature-loop/scripts/s4-args.mjs` | lượt chấm của mọi vòng | AC-8 |
| `feature-loop/skills/feature-loop/SKILL.md` | phiên chạy vòng | Known limit (2) |
| `feature-loop/workflows/acceptance-verify.js` | lượt chấm, làn ghim lại | Known limit (2) |
| `knowledge/.claude-plugin/plugin.json` | phiên (số bản) | AC-2 |
| `roadmap/.claude-plugin/plugin.json` | phiên (số bản) | AC-2 |

## Out of scope

- Cài, gỡ hay cập nhật plugin trên máy nào; sửa `~/.claude/`. Đợt mới chỉ được hưởng phần giám sát của 3.12.0 sau bước ấy.
- Khai khoá nào ở `_acceptance/config.yaml` hay gói đợt (`suite_paths`, `suites_from_ci`, `model_carry_cmd`, `dot_dung_phut`).
- Sửa `governance/`, kho kit, gói đợt; ghim lại hay vẽ lại thẻ của hồ sơ đã ký.
- Sửa lỗi của kit: thấy thì ghi vào hồ sơ.
- Gộp PR khi chưa có chữ ký kèm lời gộp của chủ kho.

## Notes

- Hành vi đổi so với 3.10.0:
  - Khoá `cung_luot_khi_vat_khong_doi` bật vì kho không khai: lượt bị từ chối mà lần sửa chỉ chạm thước, hồ sơ hay cấu hình thì chấm
    lại trong cùng lượt, một lần, không tính vào trần ba lượt.
  - Máy tự tính mốc mang kết quả sang, thôi phải khai `--carry-anchor`; mốc so ưu tiên `origin/main`.
  - Phép đo có tệp lệnh hay lệnh `config:` đổi thì chạy lại, không mang màu xanh sang.
  - Lỗi trong hợp đồng đã tìm ra được giữ khi chấm lại cùng lượt, nên lượt trước đây tự ra xanh nay có thể chờ người.
  - Giám sát của đợt chỉ được gọi khi có việc thật; đợt đứng quá 20 phút thì gọi một lần.
- Cách lùi: một PR đảo hai dòng về `v3.10.0` (`ci.yml` do chủ kho áp). Không có gì khác phải trả lại. Chỉ bỏ hành vi «cùng lượt» thì khai
  `cung_luot_khi_vat_khong_doi: false` dưới `feature_loop`, không cần lùi bản.
- Known limits (khai trước):
  - (1) Phần «sau chữ ký, 0 VIOLATION» của AC-9 chỉ đo được sau Cổng Bằng chứng.
  - (2) Phần bộ máy chấm đổi mà không có tiêu chí so hai kit: đối chứng trên code cũ, bộ đọc `paths`, mẫu báo cáo và
    `acceptance-verify.js` chạy từ lượt chấm đầu; mang kết quả sang và chấm lại cùng lượt chạy từ lượt hai. Lượt chấm của chính hồ sơ này
    chạy bằng kit đang cài trên máy (bản cũ), nên phần này chạy thật lần đầu ở lượt chấm đầu tiên sau khi nâng máy. Kit đã chấm chúng.
  - (3) Phần đợt điều phối chỉ chạy trong đợt; đợt mới là phép thử thật.
  - (4) Hồ sơ đo kit theo thẻ trên bản kéo cô lập, không đo bản cài của máy.
  - (5) Kit khai: lần sửa chỉ thêm một tệp mã mới chưa commit có thể bị coi là «vật không đổi».
- Thứ tự: chủ kho áp bản vá, mở PR, CI chạy xong trên đúng đầu nhánh, rồi mới chấm, vì E10 đọc lượt CI ấy.
- Nơi và giờ chạy: phiên ngoài đợt. Đường nền và lượt chấm chờ lượt đo dài của đợt xong và máy rảnh.
- Phép đo ở `rang/` tự kéo kit theo thẻ vào thư mục tạm ngoài kho và đối chiếu commit và cây với hợp đồng.
