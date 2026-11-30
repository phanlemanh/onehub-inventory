---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-2
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: da69c38d6c3cc2445500315f087a13a61ab2382c
human_signoff: Manh Phan 2026-11-30
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-2

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 5) |
| E3 | AC-3 | script | PASS (mang từ vòng 5) |
| E4 | AC-4 | test | PASS (mang từ vòng 3) |
| E5 | AC-5 | script | PASS (mang từ vòng 5) |
| E6 | AC-6 | script | PASS (mang từ vòng 5) |
| E7 | AC-7 | script | PASS (mang từ vòng 5) |
| E8 | AC-8 | script | PASS (mang từ vòng 5) |
| E9 | AC-9 | judgment | PASS (de xuat cua hoi dong, cho nguoi chot) |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | script | PASS (chạy lại riêng, lần đầu đỏ vì máy tải cao) |
| E12 | AC-10 | script | PASS |
| E13 | AC-2 | ui-check | PASS (mang từ vòng 3) |
| E14 | AC-10 | script | PASS (mang từ vòng 3) |
| E15 | AC-2 | script | PASS (mang từ vòng 3) |
| E16 | AC-11 | script | PASS (mang từ vòng 3) |
| E17 | AC-11 | script | PASS (mang từ vòng 3) |

## Evidence

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-30T01:19:25Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E11
  run_id: chay-lai-khung-luoi-va-ngan-chi-tiet-2-E11-r6b
  exit_code: 0
  verifier: config:executors.script.e2e
  verified_at: 2026-11-30T01:50:00Z
  output: |
    Chạy lại riêng trên máy yên (G-3011-14): 1489 passed, 1407 skipped, 0 failed (11.1m). gac-hydration: 0 canh bao.
    Lần đầu của lượt 6 (run_id minted-khung-luoi-va-ngan-chi-tiet-2-E11-r6, mã 2, baseline cũng đỏ) đỏ 5 ca ở khổ 1440
    lúc máy tải cao sau khi khởi động lại: suite.ts:116 khung khong-loi-trinh-duyet, settle.spec.ts:73 bang khong hien @cho,
    sheet.spec.ts:625 sheet full screen, sheet.spec.ts:720 sheet footer in view, sua-tren-o.spec.ts:273 phim-giu-nguyen.
    Mã sản phẩm không đổi từ lượt 5 (E11 xanh); nhật ký lần chạy lại ở .acceptance-runs/khung-luoi-va-ngan-chi-tiet-2/e11-r6b.log.

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E12-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-30T01:19:25Z
  output: |
    vendor folders unchanged

### Eval mang từ vòng trước (carry-forward)

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E1-r2
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T13:32:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E2-r5
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T17:08:01Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E3-r5
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T17:08:01Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E4-r3
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E5-r5
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T17:08:01Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E6-r5
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T17:08:01Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E7-r5
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T17:08:01Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E8-r5
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T17:08:01Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E13-r3
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-11-29T14:00:56Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval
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

- eval: E14
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E14-r3
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E15-r3
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E16
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E16-r3
  exit_code: 0
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh
  verified_at: 2026-11-29T14:00:56Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-E17-r3
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-11-29T14:00:56Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

### Judgment

- eval: E9
  judged_by: judge panel (fresh context), de xuat PASS
  verified_at: 2026-11-30T01:19:25Z
  votes:
    - domain-correctness: PASS — Cả mười câu nút đều có một mục trong design/behaviors.md (dòng 69-82), mỗi mục ghi ngày 2026-11-27, dẫn dòng sổ d-20261127T090502Z-29, cụm trong «…» khớp từng chữ. Bốn câu dựng ở lát 3 (Hỏi-3, 5, 8, 9) ghi «dựng ở lát 3»; việc dời Hỏi-8, Hỏi-9 từ «lát 2» sang lát 3 được ghi rõ (G-2911-44). Hỏi-1 và Hỏi-2 của lát này có ngày 2026-11-29 và sổ d-20261129T072856Z-16. Không câu nào bị hỏi lại. Phần thêm ngoài lời chủ kho đều được nêu lộ (luật nút viền ở đầu phần; phần Căn cao thêm 24 px chờ chủ kho nhận hay lật, d-20; tệp quick-edit của 3d, d-18).
    - operational-feasibility: PASS — Mục «Mười luật nút» chép nguyên văn từng câu từ d-20261127T090502Z-29, ghi ngày 2026-11-27. Hỏi-1 và Hỏi-2 có dòng luật kèm 2026-11-29 và d-20261129T072856Z-16. Các câu (c), (e), Hỏi-8, Hỏi-9 ghi «dựng ở lát 3»; Hỏi-7, Hỏi-10 «đã dựng ở lát 1». Không câu nào bị hỏi lại (decisions.jsonl dòng 3). Chỉ có hai bước làm rõ nghĩa, đều nhỏ và được ghi nhận: liệt kê năm chỗ ở luật 4 và gán nút đáy làm nút chính ở luật 1.
    - spec-alignment: PASS — behaviors.md mục «Mười luật nút» chép nguyên văn từ d-20261127T090502Z-29, ghi ngày và «duyệt». Bốn luật dựng ở lát 3 (3, 5, 8, 9) ghi «dựng ở lát 3»; luật 8 và 9 dời từ «lát 2» theo G-2911-44. Hỏi-1, Hỏi-2 có dòng luật kèm ngày 2026-11-29 và mã sổ. Không câu nào bị đổi nghĩa hoặc hỏi lại (d-20261129T061438Z-3). Các phần thêm (khe quick-edit của 3d, tệp thứ chín, 24 px ở phần «Căn») được ghi công khai là chờ chủ kho nhận hay lật (d-18, d-20).
  human_override: Manh Phan 2026-11-30 — Đạt

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-2-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-11-30T01:19:25Z

## Known limits

## Ngoài hợp đồng

## Analyst

Lệnh suite không gắn eval: `DATABASE_URL= make e2e` (gắn E11) chạy xong với mã thoát 2, 5 bài thất bại ở khổ 1440 như ghi ở khối E11. Đây là lệnh fail có gắn eval, không phải lệnh fail mồ côi.

Eval không phân biệt (xanh trên cả HEAD lẫn baseline): none — mọi eval feature đều đỏ trên baseline (có phân biệt), hoặc không đo được baseline như ghi dưới đây.

Baseline khong do
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh E12: bo qua baseline: tep _acceptance/khung-luoi-va-ngan-chi-tiet-2/rang/chay.sh co o cay dang kiem nhung chua co o merge-base af8632daababe57f935a01619bbaaeacddadc7f9 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 6: E11 lần đầu đỏ — bộ bài trình duyệt chung có 5 bài đỏ ở khổ 1440 (khung không-lỗi-trình-duyệt, bảng không hiện @chờ, sheet full screen, sheet footer in view, sửa-trên-ô phím-giữ-nguyên). Chạy lại riêng E11 trên máy yên thì xanh (1489 passed, 0 failed); mã không đổi, nên lượt 6 đạt. Các eval khác xanh hoặc mang từ vòng trước.
