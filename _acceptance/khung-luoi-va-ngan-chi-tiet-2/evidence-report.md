---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-2
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f96c475224bd9a6021cb3e6bf2723b8860f70292
human_signoff:
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-2

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS (mang từ vòng 3) |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | judgment | UNCERTAIN |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-10 | script | PASS |
| E13 | AC-2 | ui-check | PASS (mang từ vòng 3) |
| E14 | AC-10 | script | PASS (mang từ vòng 3) |
| E15 | AC-2 | script | PASS (mang từ vòng 3) |
| E16 | AC-11 | script | PASS (mang từ vòng 3) |
| E17 | AC-11 | script | PASS (mang từ vòng 3) |

Vòng 4 chạy lại E2, E3, E5, E6, E7, E8, E10, E11, E12 trên bản f96c4752. E1, E4, E13, E14, E15, E16, E17 giữ từ vòng trước vì delta không chạm đường dẫn của chúng. E9 là mục phán xét, còn chờ người.

## Evidence

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E1-r2
  exit_code: 0
  carried_from_round: 2
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T13:32:13Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E4-r3
  exit_code: 0
  carried_from_round: 3
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  judged_by: judge-subagent (fresh context)
  verdict: UNCERTAIN
  rationale: Mười câu nút có đủ nguyên văn, ngày 27/11 và nguồn dòng sổ; các câu dựng ở lát 3 đều ghi rõ. Nhưng Hỏi-1 và Hỏi-2 của lát này chỉ được diễn đạt lại (dòng sổ d-20261129T072856Z-16 không được chép nguyên văn), và các phần thêm (khe quick-edit của hàng 3d, chín tệp khe, phần «Căn» cao thêm 24 px trên điện thoại) chưa có lời chủ kho nhận.
  panel: đề xuất ba lens, mỗi lens một vote dưới đây
  - domain-correctness: UNCERTAIN — Hỏi-1 và Hỏi-2 chỉ có ngày và «duyệt, nhận khuyến nghị» kèm số sổ d-20261129T072856Z-16; dòng luật trong behaviors.md (dòng 83 và 86) và ho-so-can.md không chép nguyên văn. ho-so-can.md còn thêm khe record-quick-edit của hàng 3d, phần 9 gắn hàng 13 so-chu-nha và quy tắc ảnh đầu hồ sơ; chủ kho chỉ duyệt thứ tự mười phần, và d-20261129T073015Z-18 ghi các phần thêm là «chờ chủ kho duyệt».
  - operational-feasibility: FAIL — Mười câu nút có đủ (behaviors.md dòng 69-82, chép nguyên văn từ d-20261127T090502Z-29, ngày 27/11). Hỏi-1 và Hỏi-2 thì không có nguyên văn, behaviors.md dòng 83-87 và ho-so-can.md chỉ diễn đạt lại. Khe quick-edit của hàng 3d và con số «chín tệp» do giám sát thêm (d-…-18, G-2911-48) khi chủ kho chưa bảo, và tệp ghi rõ còn chờ chủ kho duyệt.
  - spec-alignment: UNCERTAIN — Mười câu nút đều có dòng luật ngày 2026-11-27; bốn điều dựng ở lát 3 (Hỏi-3, 5, 8, 9) ghi «dựng ở lát 3»; Hỏi-1 và Hỏi-2 có dòng luật kèm ngày 2026-11-29. Nhưng hai việc thêm chưa thấy chủ kho nhận: tệp khe thứ chín quick-edit cho hàng 3d (d-20261129T073015Z-18, «nếu chủ kho không nhận thì bỏ») và phần «Căn» cao thêm 24 px trên điện thoại (d-20261129T091634Z-20, «chờ chủ kho nhận hay lật»).
  required_evidence:
    - Văn bản lời giao G-2911-48 của giám sát, nơi bảo thêm khe quick-edit (3d), chủ nhà (13) và quy tắc ảnh vào ho-so-can.md (lấy ở LUAT.md của đợt dieu-phoi-nen), hoặc một dòng sổ mới có decided_by Manh Phan nhận chín tệp khe. Nếu có, các phần thêm hết là việc không ai bảo.
    - Một dòng luật trong behaviors.md hoặc ho-so-can.md chép nguyên văn câu chủ kho nhận Hỏi-1 và Hỏi-2 ngày 2026-11-29, lấy từ trường decision của dòng d-20261129T072856Z-16 trong _acceptance/khung-luoi-va-ngan-chi-tiet-2/decisions.jsonl; hoặc ghi rõ chủ kho chấp nhận dạng tóm tắt hiện có.
    - Dòng sổ (decided_by Manh Phan, sau d-20261129T091634Z-20) ghi chủ kho nhận hay lật việc phần «Căn» cao thêm 24 px trên điện thoại.
    - Dòng sổ ghi chủ kho nhận khe quick-edit của hàng 3d và con số chín tệp khe, đặt sau dòng 18 của decisions.jsonl; nếu không có, ho-so-can.md phải ghi khe ấy là «giám sát thêm, chờ chủ kho duyệt».
  human_override:  # chi nguoi ghi

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-29T15:52:13Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E11
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E11-r4
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-11-29T15:52:13Z
  output: |
    gac-hydration: 0 canh bao

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E12-r4
  exit_code: 0
  baseline: green
  verifier: không có nguồn
  verified_at: 2026-11-29T15:52:13Z
  output: |
    (không có dòng in ra; git diff không thấy tệp nào đổi dưới src/components/ui hay src/components/reui)

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E13-r3
  exit_code: 0
  carried_from_round: 3
  verifier: ui-check
  verified_at: 2026-11-29T14:00:56Z
  screenshot: evidence/E13-proto-1440-full.png
  observed: |
    I opened each frame file and read it.

    E13-proto-1440-full.png (/proto/ho-so-can, TeamLead, 1440, light, record 1202 "Chưa đủ để rao", panel shown in full):
    - Order from top: grey photo box; summary (status, price, project); line "Đứng thay, hàng 19b · 1"; confirmation row with outline button "Đứng thay 15" at the head of the section, then "Mức đủ thông tin 3/5"; Căn (Sửa, Báo sai thông tin); "Lần chào đang mở" with outline "Đứng thay 3c" and "Sửa"; section "ĐỨNG THAY 15" (Hình ảnh); "Các lần chào của căn · 1"; "ĐỨNG THAY 13" (Chủ nhà); "ĐỨNG THAY 3C" (Lịch sử) last; one solid blue "Hỏi đầu chủ" at the bottom.
    - The "…" button is at the head of the record.

    E13-proto-360-full.png (360):
    - Same order. The Căn buttons (Sửa, Báo sai thông tin) sit on a row under the section title.
    - "Lần chào đang mở" shows "Đứng thay 3c" and "Sửa" on a row under the title.
    - Solid blue button at the bottom.

    E13-proto-360-menu.png: the "…" menu (name "Việc với căn 1202") opens with one item, "Đứng thay 12". The 1440 menu was also checked by script: ["Đứng thay 12"] (E13-proto-1440-menu.png, not opened by me).

    E13-gate-crop.png (cropped from E13-gate-full.png, the owner-approved still "Ảnh gộp", 1440 and 360):
    - Same part order: photo, summary, Về tay 19b, Sẵn sàng bán with the outline button and the freshness/completeness block, Căn, Lần chào đang mở with the outline "Đã xác nhận" button and Sửa, Hình ảnh, Các lần chào, Chủ nhà, Lịch sử, solid blue bottom button.
    - The "…" menu in the still shows "Gắn sang căn khác 12".
    - On the phone, the Căn and Lần chào buttons sit on a row under the title, as in the proto.

    E13-inv-1440-full.png and E13-inv-360-full.png (/inventory, empty slots):
    - Only today's parts: summary, mức đủ, Căn, Lần chào đang mở with "Sửa", Các lần chào, solid blue bottom button.
    - No photo box, no stand-ins, no "…". It reads like today's record.
    - I compared it only with the older reference image 3h-ho-so-khac--360--sang.png. That image has different data (listing 1303, different status), so it is not a pixel baseline.

    Minor differences from the still: stand-in labels replace real content, and the proto adds "· 1" after "Đứng thay, hàng 19b". Both fit the expected description.
  network_observed: clean
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E14-r3
  exit_code: 0
  carried_from_round: 3
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E15-r3
  exit_code: 0
  carried_from_round: 3
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E16-r3
  exit_code: 0
  carried_from_round: 3
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E17-r3
  exit_code: 0
  carried_from_round: 3
  verifier: config:executors.design.khuon
  verified_at: 2026-11-29T14:00:56Z
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-11-29T15:52:13Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên bản đang kiểm lẫn baseline): E12 (hồi quy có chủ ý: không đổi src/components/ui và src/components/reui).

Baseline không đo:
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E2: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7e620f0bd5ce81c706f2a3f573974ed0f473f2c8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E3: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7e620f0bd5ce81c706f2a3f573974ed0f473f2c8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E5: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7e620f0bd5ce81c706f2a3f573974ed0f473f2c8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E6: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7e620f0bd5ce81c706f2a3f573974ed0f473f2c8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E7: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7e620f0bd5ce81c706f2a3f573974ed0f473f2c8 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E8: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 7e620f0bd5ce81c706f2a3f573974ed0f473f2c8 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: BLOCKED — bộ chấm chưa chạy được trọn vẹn; trả về thực hiện.
Round 2: REJECT — có eval đỏ; đã sửa.
Round 3: PENDING-JUDGMENT — mọi phép đo máy xanh, E9 còn chờ người.
Round 4: PENDING-JUDGMENT — chạy lại E2, E3, E5, E6, E7, E8, E10, E11, E12 trên f96c4752 (E3 đổi cách chấm chiều cao sau khi CI báo clone nông không chạy được git merge-base); mọi phép đo máy xanh, E9 còn UNCERTAIN chờ người.
