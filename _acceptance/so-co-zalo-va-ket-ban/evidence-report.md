---
schema_version: 2
feature_slug: so-co-zalo-va-ket-ban
verdict: BLOCKED
failed_evals: []
reason: "E4 (bash _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh E4): lenh dai CHUA XONG — tac tu dung cho o __CHUA_XONG, chua co dong __EXIT="
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1272d8e4944a1bb0dccc4e1181e01b0ae19ceeca
human_signoff: Manh Phan 2026-12-27
---

# Evidence Report: so-co-zalo-va-ket-ban

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | BLOCKED |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-11 | script | PASS |
| E12 | AC-12 | script | PASS |
| E13 | AC-10 | script | PASS (mang từ vòng 1) |
| E14 | AC-10 | script | PASS (mang từ vòng 1) |
| E15 | AC-10 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-so-co-zalo-va-ket-ban-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        + false

    __EXIT=0

- eval: E2
  run_id: minted-so-co-zalo-va-ket-ban-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        AssertionError: the old number's person: expected 'person' not to be 'person' // Object.is equality

    __EXIT=0

- eval: E3
  run_id: minted-so-co-zalo-va-ket-ban-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        Received: "[Tên] xChủ bánSố chủ nhà: •••• ••• 099Z[Tên] ZChưa kết bạn với Zalo của sàn.Lời cho người cũ16/150ThôiGửi lời mờiGửi từ Zalo của sàn, chủ nhà không thấy tên bạn."

    __EXIT=0

- eval: E4
  run_id: minted-so-co-zalo-va-ket-ban-E4-r2
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  note: lệnh chưa chạy xong nên không có mã thoát và chưa có kết quả đạt hay hỏng; các dòng dưới đây là đoạn cuối đọc được lúc dừng chờ, không đủ để kết luận; cần chạy lại E4 và chờ tới khi lệnh kết thúc
  output: |
        AssertionError: two invitations: expected [ 'placed', 'placed' ] to deeply equal [ 'asked', 'placed' ]
        - Expected
        + Received
        -   "asked",
        +   "placed",

    __CHUA_XONG

- eval: E5
  run_id: minted-so-co-zalo-va-ket-ban-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        +   "known": "never",

    __EXIT=0

- eval: E6
  run_id: minted-so-co-zalo-va-ket-ban-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
    «Lưu» one shade lighter: red with «owner part moved: off-adding-1440»

    __EXIT=0

- eval: E7
  run_id: minted-so-co-zalo-va-ket-ban-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        +   {

    __EXIT=0

- eval: E8
  run_id: minted-so-co-zalo-va-ket-ban-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        + Received:

    __EXIT=0

- eval: E9
  run_id: minted-so-co-zalo-va-ket-ban-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
    without stop 2: red with «E3 exits 0 with «database» red»

    __EXIT=0

- eval: E10
  run_id: minted-so-co-zalo-va-ket-ban-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        - Timeout 5000ms exceeded while waiting on the predicate

    __EXIT=0

- eval: E10U
  run_id: minted-so-co-zalo-va-ket-ban-E10U-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  screenshot: evidence/E10U-step1.png
  observed: |
    Moi khung duoi day deu tra loi CO (khop anh duyet, tru cac khac biet da khai; so muc trong ngoac).
    BANG HANG (step1-57):
    - bh-chua-ro-1 1440/360: cau «Chua ro loi moi da di chua...» va nut «Tim tren Zalo»: CO (360 nut thap hon, muc 2).
    - bh-co-1 1440, 1440-toi, 360, 360-toi: form Thoi/Luu, ten, so 0900 000 099 dang chon, «Tim tren Zalo» duoi o so, Vai: CO (360 nut sat mep trai, muc 3).
    - bh-co-2 1440, 1440-toi, 360, 360-toi: the «[Ten] Zalo 99», «Chua ket ban...», «Luu chu nha roi bam «Ket ban».»: CO (avatar chu, muc 9).
    - bh-co-3 1440, 1440-toi, 360, 360-toi: the co nut «Ket ban»: CO (khong co thong bao noi o 360, muc 10).
    - bh-da-moi-1 1440, 1440-toi, 360, 360-toi: dong «Da moi ket ban 26/12 · [Ten] D», khong the, khong nut: CO.
    - bh-het-luot-1 1440, 1440-toi, 360, 360-toi: the va o khoa «Hom nay san da het luot moi ket ban.», khong nut: CO.
    - bh-het-luot-gui-1 1440/360: loi chao 97/150, chi «Thoi», cau het luot: CO.
    - bh-het-phien-1 1440/360: o khoa «Zalo cua san da het phien...»: CO (ten quan tri la du lieu thu).
    - bh-het-tim-1 1440/360: o khoa «...het luot tim tren Zalo.»: CO.
    - bh-ho-moi-1 1440/360: «Nguoi nay da moi ket ban...» + «Ket ban»: CO.
    - bh-khac-1 1440/360: «...dang gan voi mot lien he khac... gop hai lien he.», khong nut: CO.
    - bh-khong-1 1440/360: «Dang tim...» (co vong quay, muc 4): CO. bh-khong-2 1440/360: «So nay khong co Zalo, hoac nguoi ay chan tim bang so.»: CO.
    - bh-la-ban-1 1440/360: «Da la ban voi Zalo cua san.», khong nut: CO.
    - bh-loi-1 1440/360: «Chua tim duoc: Zalo tu choi lan tim nay.» + nut tim: CO. bh-mat-1 1440/360: «...dang mat ket noi.» + nut tim: CO.
    - bh-menu-1 1440/360: Hien so, Sua, Tim tren Zalo, Go khoi can (thu tu, muc 1; Lich su, muc 10): CO.
    - bh-moi-1 1440, 1440-toi, 360, 360-toi: the + «Ket ban»: CO.
    - bh-moi-2 1440, 1440-toi, 360, 360-toi: o loi chao, «Thoi», «Gui loi moi», «Gui tu Zalo cua san...»: CO (vien chon o 360, muc 10).
    - bh-moi-3 1440, 1440-toi, 360, 360-toi: the «Da moi ket ban 26/12 · [Ten] D»: CO.
    - bh-qua-han-1 1440/360: «Da moi ket ban 25/11» + «Tim tren Zalo»: CO.
    - bh-tat-1 1440/360: chi dong chu nha, khong gi cua Zalo: CO. bh-tat-2 1440/360: form khong co nut tim: CO.
    - bh-thieu-1 1440/360: so 0900 000 do, cau loi 10 chu so, «Tim tren Zalo»: CO (muc 3).
    - bh-toan-co-2 1440/360: ca trang Bang hang + ngan ho so co the Zalo trong form, «Ghi cuoc goi»: CO (du lieu, rail, cuon; muc 10).
    - bh-toan-moi-2 1440/360: ca trang + o loi chao trong ngan: CO (1440 cuon khac, xem ghi chu a).
    - bh-tu-choi-1 1440/360: o loi chao vien do, «Chua di: Zalo tu choi loi moi nay.»: CO.
    - bh-van-chua-ro-1 1440/360: «Zalo khong cho biet loi moi truoc da di chua.» + «Ket ban»: CO.
    HOP THU (step58-63):
    - ht-thay 1440, 1440-toi, 360, 360-toi: muc «Chu nha chua co cuoc tro chuyen», dong chu nha co «Ket ban», 1440 co «Chon mot cuoc tro chuyen de doc.»: CO (muc 8, 10).
    - ht-soan 1440, 1440-toi, 360, 360-toi: o loi chao, «Gui loi moi», «Thoi», «Xong», dong dau khung: CO (muc 6, 7, 8).
    - ht-moi 1440, 1440-toi, 360, 360-toi: «Da moi ket ban 26/12», o Tra loi/Ghi chu noi bo co khoa (1440), thong bao «Da gui loi moi...» che o 360: CO (muc 5, 7, 8).
    LIEN HE (step64-81):
    - lh-bang 1440, 1440-toi, 360, 360-toi: bang co cot «Zalo» voi cac chu Chua tim/Chua ket ban/Da moi/Da la ban/Khong thay Zalo/—: CO (cot trai, cuon ngang, muc 10).
    - lh-chao 1440, 1440-toi, 360, 360-toi: ho so co o loi chao duoi so: CO.
    - lh-hetphien 1440/360: cau het phien, khong nut tim: CO.
    - lh-khac 1440/360: Hien so + Tim tren Zalo, the «gan voi lien he khac»: CO.
    - lh-khongchu 1440/360: «Chi ket ban duoc voi chu nha cua can ban giu.»: CO.
    - lh-lai 1440/360: «Chua ket ban...» + «Ket ban», co «Tim tren Zalo» canh so: CO (muc 2).
    - lh-loc-1440: chip «Zalo: Chua tim», 3/11 dong: CO.
    - lh-menu 1440/360: Sua, Tim tren Zalo, Xoa lien he: CO.
    - lh-moi 1440/360: the «Da moi ket ban 26/12», thong bao da gui: CO (1440 nut «Chon» bi cat, muc 11).
    - lh-thay 1440, 1440-toi, 360, 360-toi: the nguoi Zalo + «Ket ban», «Tim tren Zalo» canh so: CO (muc 2, 9).
  network_observed: n-a (driver)
  output: |
    A4: da mo bang Read ca 81 tam ghep (trai = anh duyet, phai = san pham), phu du 109 khung; moi khung: CO (dung trang thai da duyet, khac biet deu nam trong danh sach da khai) -> PASS.
    Ghi chu cho chu ke (khong tinh la loi, nhung nen biet): (a) bh-toan-moi-2-1440: anh duyet khong thay thanh tieu de ngan ho so (trang cuon khac), san pham thay du; muc 10 khai «cho cuon cua trang trong khung co the khac» nhung chi neu ten bh-toan-co-2; toi xep cung loai. (b) bh-tu-choi-1-360: nut «Gui loi moi» dam hon mot chut (dang tro, muc 10).
    Frame da luu (thu muc /private/tmp/claude-501/s/206621007630/scratchpad/ghep3/_acceptance/so-co-zalo-va-ket-ban/evidence/): E10U-step1.png ... E10U-step81.png (step1-57 = bh-, step58-63 = ht-, step64-81 = lh-), va E10U-run.log. Dev server 127.0.0.1:3470 toi khong khoi dong (bai tu dung server rieng). Khong co E10U-network.txt vi driver chi chup anh.

- eval: E11
  run_id: minted-so-co-zalo-va-ket-ban-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
      11 passed (4.2m)

    __EXIT=0

- eval: E12
  run_id: minted-so-co-zalo-va-ket-ban-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/so-co-zalo-va-ket-ban/rang/chay.sh
  verified_at: 2026-12-26T14:15:31Z
  output: |
        Expected: visible

    __EXIT=0

- eval: E13
  run_id: minted-so-co-zalo-va-ket-ban-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-26T09:31:09Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-so-co-zalo-va-ket-ban-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T09:31:09Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-so-co-zalo-va-ket-ban-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T09:31:09Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-so-co-zalo-va-ket-ban-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-26T14:15:31Z

- cmd: npm run build
  run_id: minted-so-co-zalo-va-ket-ban-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-26T14:15:31Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-so-co-zalo-va-ket-ban-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-26T14:15:31Z

## Known limits

- AC-5, chủ nhà có từ hai số: lần tìm số thứ nhất không thấy ai vẫn được ghi là đã tìm lại người ở số thứ hai, nên cửa mời có thể mở lại sớm và người ấy có thể nhận hai lời mời. Người chấm xếp mục này trong hợp đồng, mức vừa. Đọc mã mà biết, chưa dựng lại.
- AC-4, phép E4 không có kết quả ở lượt này: tác tử nộp đuôi nhật ký của lần chờ trước. Bảng và kết luận giữ BLOCKED.
- Sáu chỗ đếm lời mời trên trình duyệt không chờ dịch vụ Zalo làm xong mọi việc, nên có thể không thấy một lời mời thừa đi ra muộn: ket-ban-cung-luc.spec.ts lượt cuối, ket-ban-mot-lan-bam.spec.ts hai ca, ket-ban-da-moi.spec.ts, ket-ban-tim.spec.ts, ket-ban-hop-thu.spec.ts. Tầng dữ liệu có ca đo riêng cho «một lần bấm, một lời mời».
- Suy từ mã, chưa thấy xảy ra: danh sách đọc lại tới sau một lần tìm thì tên và câu báo vừa hiện có thể biến mất, ô lời chào đang mở đóng lại; chữ đã gõ còn giữ.
- Ca ket-ban.spec.ts:475. Một lần đỏ ở lượt ghim của hàng khác, khổ 414. Điểm bấm lệch khớp số cuộn của trang nằm sau; vì sao trang cuộn thì chưa rõ, chưa dựng lại được. Menu đứng yên trên màn, không có gì được gửi đi. Lặp riêng 8 lần ở Mini M6: đạt cả 8. Ở máy này trên bản đã chấm: 16 trên 16 lần đạt.
- Hai ca của ket-ban-da-moi (dòng 60 trên CI của PR 455, dòng 81 ở máy M6-01 lúc quá tải) đỏ cùng một kiểu: bấm «Gửi lời mời» ngay sau khi sửa lời chào thì cú bấm không ăn. Hộp còn mở, chữ còn nguyên, không có câu lỗi, không gửi gì; bấm lại thì gửi đúng một lần. Gốc đã dựng lại: đo ở 1272d8e49, hồ sơ căn, khổ 1440, khi thẻ người nằm thấp hơn chỗ thường khoảng 21 đến 49 px thì hộp mở ra tự cuộn và nút gửi rơi cách nút vừa bấm dưới 24 px; bấm trong 0,6 giây bị coi là bấm đúp, không gửi. Chờ 0,7 giây thì gửi. Người thật chỉ gặp nếu mở hộp, sửa chữ và bấm gửi trong 0,6 giây. Chưa rõ vì sao thẻ thấp xuống ở hai lần đỏ thật. Sửa bài kiểm sau 31/12, không nới 24 px hay 0,6 giây. Hai ca này thuộc phép E4.
- Lượt so ảnh đỏ 15:20 ngày 26/12: chưa rõ gốc.
- Năm chỗ khác ảnh duyệt chủ kho đã nhận («Nhận như hiện nay», 19:34:53 ngày 26/12) nằm trong decisions.jsonl. Mọi ô chờ chủ kho và các giới hạn khác nằm ở the-cong-bang-chung.md.
- Căn có hai chủ nhà: kết quả tìm người trên về, hoặc tên người trên hết hạn sau 2 phút, đúng lúc đang viết lời chào cho người dưới, thì hộp lời chào dời chỗ và ngón tay đang bấm có thể trúng «Gửi lời mời». Lời mời vẫn tới đúng chủ nhà của hộp ấy, đúng lời đang hiện. Đọc mã mà biết, chưa ai dựng được.
- Viết lời chào quá 2 phút sau lúc tìm: tên và ảnh Zalo hết hạn, hộp lời chào dựng lại. Chữ đã gõ còn trong bản nháp; bấm gửi đúng khoảng 0,6 giây ấy thì không ăn. Con trỏ có thể nhảy, chữ Telex đang gõ dở có thể mất: chưa đo. Không gửi sai.
- Kết nối Zalo mất rồi có lại trong lúc đang viết lời chào: bấm «Gửi lời mời» trong khoảng 0,6 giây sau khi nút hiện lại thì cú bấm bị bỏ qua, màn không báo. Chữ còn nguyên, bấm lại là gửi. Đo trên mã của hàng ZL-3: 0,4 giây bị bỏ qua, 1,0 tới 1,1 giây thì đi; khoảng giữa chưa đo.
- Trang Liên hệ có thể chậm khi vừa thêm nhiều chủ nhà mà cơ sở dữ liệu chưa kịp đếm lại bảng. Ở mức sát thực tế, 45 chủ nhà chưa được đếm, trang mở mất khoảng 0,8 tới 1 giây. Dữ liệu và quyền đều đúng. ZL-3 mang bản sửa. Chèn thẳng 60 tới 110 chủ nhà cùng lúc thì mất 4 tới 16 giây, quá 15 giây trên máy GitHub; màn hình hiện không làm được việc này. Câu này thay «khoảng 6 giây» ở ô 5.6 của thẻ.
- Bốn dòng trên ghi thêm sau lượt chấm, lúc chủ kho ký 27/12; kết luận và số liệu của lượt chấm không đổi.

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

none — không có eval nào trong danh sách không-phân-biệt của vòng này. Baseline của mọi eval ghi n-a vì vòng này không đo, nên báo cáo không chứng minh eval nào hỏng trên bản gốc.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E10U failed — hai cảnh chụp (lh-lai, bh-van-chua-ro-1, ở 360 và 1440) không dựng đúng trạng thái đã duyệt; theo người chấm là do cảnh đo rang/anh.pw.ts, chưa thấy lỗi sản phẩm. Returned to implementation.
Round 2 (lượt chạy đầu): BLOCKED — lệnh E5 chưa chạy xong; E10U đạt.
Round 2 (chạy lại): BLOCKED — lệnh E4 chưa chạy xong nên chưa có kết quả; E5 đã chạy xong và đạt, không eval nào được ghi là hỏng. Cần chạy lại E4.
