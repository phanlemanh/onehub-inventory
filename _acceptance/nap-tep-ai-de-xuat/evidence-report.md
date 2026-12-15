---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: REJECT
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a6ce6d49750e2312909f73857feb2cfb2ae16398
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

Vòng 5. Mọi lệnh máy đều xanh, nhưng người rà soát tìm thấy hai lỗi trong hợp đồng (AC-2, mức high) ở luật che số: các chữ số \p{No} như ❶ ➊ ⓵ ⓿ ⑴ ⒈ không được che. Số điện thoại viết bằng các ký tự đó đi tới AI nguyên văn. Đây là dữ liệu cá nhân, nên theo ADR-0056 nó chặn vòng này. Chi tiết nằm ở review-findings.md.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS (mang từ vòng 1) |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PASS (đề xuất của hội đồng, chờ người) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E11 | AC-4 | script | PASS (mang từ vòng 1) |
| E12 | AC-5 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T06:31:28Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    chạy 1 lần, qua 1 lần, không phương sai

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T06:31:28Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    chạy 1 lần, qua 1 lần, không phương sai

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T06:31:28Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    chạy 1 lần, qua 1 lần, không phương sai

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T06:31:28Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    chạy 1 lần, qua 1 lần, không phương sai

- eval: E7
  run_id: minted-nap-tep-ai-de-xuat-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-15T06:31:28Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    E7-may-doan-1440-light: buoc Ghep cot, «Còn 2 câu». Dong «Giá chào» (hoa gia tri) co huy hieu «Cần người», cau hoi «Giá trị hợp cả Giá chào và Diện tích», dau «Máy đoán» (huy hieu vien trung tinh), mot cau ly do «Diện tích — Số từ 38 đến 52 có phần lẻ, giống diện tích m2», hai nut «Là Diện tích» (dung dau, may doan) va «Là Giá chào» mang ten truong. Dong «Pháp lý»: «Máy đoán» + ly do + «Đúng»/«Không phải». Phan 3 cot giu lam truong rieng: Hg «Chữ», Phí QL «Số» va dong «Trường riêng «Phí quản lý» · Số — Số tiền đóng mỗi tháng» kem «Đúng»/«Không phải»; ten va kieu de xuat co mat. Chu doc ro.
    E7-may-doan-1024-dark: cung noi dung o 1024 toi, bo cuc xep dong, dau «Máy đoán» vien trung tinh, chu sang tren nen toi doc duoc, nut du ba dong.
    E7-dung-1440-light: sau khi bam «Là Diện tích» o dong hoa va «Đúng» o Phí QL: «Còn 1 câu» (giam tu 2); Diện tích = «Cột 2» (nguon: nguoi chot), Giá chào = «Tệp không có»/Giữ nguyên; dong Pháp lý van cho tra loi; dong Phí QL chuyen sang «Số · lưu tên «Phí quản lý»» khong con nut. Cac hang da ve giu vi tri.
    E7-dung-1024-dark: tuong tu o 1024 toi, «Còn 1 câu», Diện tích chot Cột 2, chu doc duoc.
    E7-cua-loi-1440-light / 1024-light: khach gia loi → buoc nhu ba tang: «Còn 2 câu», dong Giá chào va Pháp lý chi co cau hoi + «Đúng»/«Là Diện tích»/«Không phải», KHONG co «Máy đoán», KHONG co dai bao loi.
    Khop Expected; khac anh duyet dung-canh chi o huy hieu «Máy đoán» (vien trung tinh theo quyet dinh chu kho) — dung nhu step 4 neu.
  network_observed: n-a (driver)
  output: |
    Spec đã qua: dấu «Máy đoán» + lý do, nút đầu là nút máy đoán, trường riêng có kiểu đề xuất, vị trí hàng không nhảy, axe nghiêm trọng/critical rỗng ở sáng và tối tại 1440 và 1024, bấm «Đúng» giảm «Còn 2 -> Còn 1», cửa lỗi không có [data-source=may-doan] và không role=alert.
    Lưu ý: ảnh E7-dung full-page có thanh đầu trang dính bị chụp giữa trang, nhiễu của fullPage capture, không ảnh hưởng nội dung.

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T06:31:28Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-15T06:31:28Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Judgment

- eval: E8
  judged_by: hội đồng ba góc nhìn (panel giữ nguyên từ round 3 — inputs không đổi, không chấm lại; rationale xem round đó)
  proposal: PASS
  votes:
    - domain-correctness: PASS (r3)
    - operational-feasibility: PASS (r3)
    - spec-alignment: PASS (r3)
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-15T06:31:28Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-15T06:31:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay

Eval không-phân-biệt (pass trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature):

- E9 (`design-floor-khuon.mjs --kiem`): cần viết lại để assert hành vi mới, hoặc xác nhận là regression-guard có chủ ý. Round này baseline không đo lại, nên ghi `baseline: n-a`.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: REJECT — luật che số còn sót các dạng chữ số Unicode (xem commit ff84e2f11); đã sửa ở a59896365 và a6ce6d497.
Round 5: REJECT — mọi eval máy xanh, nhưng còn hai lỗi in-contract mức high ở redact.ts (chữ số \p{No} như ❶ ➊ ⓵ ⓿ ⑴ ⒈ không được che, AC-2). Quay lại bước sửa với bài sinh phủ cả lớp.
