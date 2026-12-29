# Review findings: bam-quay-lai-giu-bo-loc (round 4)

## Trong hợp đồng

- **faults.py pins the old cell count (16) for «Ngoài-4: one thing a person does is left out», but the case now asks for 22: the fault is a MISS and E8 (`chay.sh faults`) exits 1** — `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py:275` · high · AC: AC-9
  The fault removes the "goes to Today" turn from tests/don-mot-kieu/call-memory.test.tsx and pins the red sentence "to have a length of 16". After the merge of PR 469 (938661287) that test asserts `expect(cells).toHaveLength(22)`, because the new places "Today, on a phone" and "Today's reminders, on a phone" and the turn "goes to Today on a phone" were added. The pinned text can therefore no longer appear.  I ran `python3 -I _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py "Ngoài-4"` on HEAD. Output: `FIT | 2 of 124 faults fit the code` `MISS | Ngoài-4: one thing a person does is left out | AssertionError: expected [ …(20) ] to have a length of 22 but got 20` `1 of 2 faults turn their case red`, exit 1.  `--fit` does not catch this, because it only checks that the edited code still matches, not the pinned sentence. Since `main()` returns 1 on any miss, the whole E8 eval (AC-9, «exit 0») fails after its long run, whatever the product does. The product is not at fault here.  Fix: pin "to have a length of 22". The `expected` of E7 in evals.yaml (line 65) has the same stale number («đủ 16 ô») and should say 22.
- **Hình dạng 5 (số assert khác số phần tử của ma trận): dòng phá «Ngoài-4: one thing a person does is left out» ghim «to have a length of 16» trong khi ma trận đã là 22 ô, nên E8 in MISS và thoát 1** — `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py:275` · high · AC: AC-9
  Dòng phá này bỏ việc «goes to Today» khỏi TURNS rồi đòi thông điệp đỏ chứa «to have a length of 16». Sau khi ghép khung hồ sơ của PR 469 (commit 938661287), tests/don-mot-kieu/call-memory.test.tsx:392 đã là `expect(cells).toHaveLength(22)`. Ở d181b76b5 (lượt 3) con số còn là 16; chuỗi ghim trong faults.py không được đổi theo.  Đã chạy `python3 -I _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py --unit "Ngoài-4"` trên HEAD (phép phá chạy trong bản sao): «MISS | Ngoài-4: one thing a person does is left out | AssertionError: expected [ …(20) ] to have a length of 22 but got 20», rồi «1 of 2 faults turn their case red», exit 1.  Bước --fit không bắt được vì nó chỉ soi chuỗi mã nguồn, không soi thông điệp ghim: nó báo «124 of 124 faults fit». Hệ quả: E8 khai «exit 0» nhưng lệnh `chay.sh faults` không thể ra 0 trên cây này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E7 paths omit the files its measure now depends on (inventory-address.ts, page-moves.ts, leave-page.ts)**
  Người dùng thấy gì: Người dùng chưa thấy gì khác. Nhưng sau này nếu phần giữ bộ lọc khi quay lại bị sửa, một kết quả đo cũ vẫn có thể được tin là còn đúng.
  Căn cứ: Không ảnh hưởng người dùng hôm nay và không đụng dữ liệu; rủi ro chỉ nằm ở lần sửa sau, và bổ sung sau thì rẻ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ khẳng định «không có gì sai», không đối chứng việc đã làm): bước cuối «goes Back twice» của ca «a question answered with staying» không bao giờ chạy mà ca vẫn xanh**
  Người dùng thấy gì: Trường hợp được hỏi trước khi rời, chọn ở lại, rồi bấm quay lại hai lần chưa được kiểm thực. Nếu có lỗi ở đúng đường đó thì người dùng mới là người gặp đầu tiên.
  Căn cứ: Chỉ là một đường hiếm chưa được đo, chưa thấy lỗi thật hay mất dữ liệu; bổ sung bài đo sau thì rẻ.
  file: `tests/bam-quay-lai/history.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số khai trong evals không khớp số phần tử đang đo): E7 ghi «đủ 16 ô» khi ma trận có 22; E6 ghi «hai lần 2.000 chuỗi» khi bài chạy 8.000**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì. Người đọc hồ sơ nghiệm thu sẽ thấy vài con số khai không khớp với những gì thực sự được đo.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ làm hồ sơ khó đối chiếu; sửa chữ sau rất rẻ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case thiếu so với lời khai, còn nguyên từ lượt trước): E5(b) khai hai kịch bản theo khổ và «đúng một lần ghi đã đi», bài chạy một kịch bản và không đếm lần ghi**
  Người dùng thấy gì: Trường hợp trên điện thoại gõ ghi chú trước rồi mới ghi cuộc gọi chưa được thử, và chưa kiểm rằng cuộc gọi chỉ được lưu đúng một lần.
  Căn cứ: Chưa thấy lỗi thật; nếu có ghi trùng thì người dùng nhìn thấy được trong lịch sử cuộc gọi, và bổ sung bài đo sau không đắt.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «khác lúc trước» trong khi lời hứa là bằng giá vừa lưu, còn nguyên từ lượt trước): ca «a price saved by …» không so số hiện ra với số đã gõ**
  Người dùng thấy gì: Bài thử chỉ xác nhận giá đã đổi và không bị trả về giá cũ sau khi quay lại, chưa xác nhận đó đúng là con số người dùng vừa gõ.
  Căn cứ: Chưa thấy lỗi thật và giá hiện ngay trên màn để người dùng tự kiểm; siết bài đo sau thì rẻ.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **The add row's code outlives a new grid, but its send lock and its message do not: a refused add is silent, and a second Enter sends the unit twice (r3 · tệp đã đổi)**
  Người dùng thấy gì: Đang thêm một căn mà chuyển ngay sang toà hay góc nhìn khác thì mã căn vẫn nằm trong ô nhưng không báo thêm được hay hỏng. Bấm Enter lần nữa thì gửi thêm một lần, và có thể thấy câu «Căn này đã có trên Bảng hàng» cho chính căn mình vừa thêm.
  Căn cứ: Không tạo căn trùng và không mất dữ liệu, chỉ gây khó hiểu khi thao tác đúng lúc đang gửi; vì lỗi thêm căn có thể trôi qua không báo, người ký nên biết và có thể muốn mở việc riêng.
  file: `src/modules/listings/ui/grid-visit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «khác lúc trước» trong khi lời hứa là bằng giá vừa lưu): ca trình duyệt «a price saved by …» không so số hiện ra với số đã gõ (r3 · tệp đã đổi)**
  Người dùng thấy gì: Phép thử trên trình duyệt chỉ kiểm giá có đổi sau khi lưu, không kiểm đúng con số vừa gõ. Nếu màn hiện sai giá sau khi lưu và quay lại thì phép thử này không bắt được.
  Căn cứ: Chưa thấy người dùng gặp giá sai và một phép thử khác đã ghim con số, nên ghi nhận là đủ; siết thêm sau này rẻ.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ khẳng định «không chuỗi nào sai», chiều đỏ được khai nhưng không có): E13 dẫn số đo ở design.md mà tệp ấy không ghi, và không phép phá nào chạy nhóm walks (r3 · tệp đã đổi)**
  Người dùng thấy gì: Phép thử đi lại nhiều bước trên bản dựng thật chưa có ghi chép nào chứng tỏ nó bắt được lỗi. Người dùng không thấy gì khác, nhưng độ tin của lời «không chuỗi nào sai» thấp hơn hồ sơ nói.
  Căn cứ: Không ảnh hưởng trực tiếp người dùng hay dữ liệu; chỉ cần ghi rõ giới hạn của bằng chứng, bổ sung sau được.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (phép đếm lớp không đếm thứ đã đo): history.test.tsx khẳng định 28.561 chuỗi nhưng 6 trong 13 ca «first: …» không làm việc nào; E6 lại ghi 12 việc và 20.736 chuỗi (r3 · tệp đã đổi)**
  Người dùng thấy gì: Số tình huống quay lại mà hồ sơ nói đã thử lớn hơn số thực sự được thử, gần một nửa không làm thao tác nào. Người dùng không thấy gì khác, nhưng phạm vi đã kiểm hẹp hơn con số công bố.
  Căn cứ: Không gây lỗi hay mất dữ liệu cho người dùng, còn các phép thử khác về quay lại; ghi đúng giới hạn là đủ, sửa sau rẻ.
  file: `tests/bam-quay-lai/history.test.tsx`
  severity: low
  Đề xuất: known-limits

- **faults.py copies node_modules with an absolute self-link now in this worktree, so page-level cases fail in the copy before any fault is put in (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Lượt tự kiểm độ nhạy của các bài đo có thể báo đỏ vì môi trường máy chứ không phải vì sản phẩm.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; chỉ cần nhớ kiểm lại môi trường máy trước khi tin một kết quả đỏ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (so bằng nhau mà không có đối chứng dương): ca «a type tab» so thẻ sáng và cột đang hiện với chính nó, không khẳng định thẻ đã sáng hay cột đã đổi (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nếu sau này quay lại mà thẻ loại hình hay các cột hiển thị sai, bài kiểm tự động có thể không phát hiện.
  Căn cứ: Rủi ro là bỏ sót một lỗi hiển thị về sau, không mất hay lộ dữ liệu, tải lại trang là xem lại được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case rỗng, còn nguyên từ lượt 1): ca «the first read that works, after one that failed» không đi qua bước hỏng rồi đọc được (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Một bài kiểm tự động mang tên tình huống đọc hỏng rồi đọc được nhưng thực ra không thử tình huống ấy.
  Căn cứ: Tình huống này đã có bài kiểm khác canh, nên sửa thêm mang lại rất ít cho người dùng.
  file: `tests/bam-quay-lai/visit.test.tsx`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, không có phép đếm, còn nguyên từ lượt 1): E3 hứa «bài đếm đúng số ca của bảng» và «đúng ca của vế ấy đỏ, ca khác xanh» nhưng không bước nào đo (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Nếu ai đó bớt một loại bộ lọc khỏi danh sách kiểm, sẽ không có cảnh báo tự động.
  Căn cứ: Chỉ là độ chặt của việc kiểm, không chạm sản phẩm hay dữ liệu.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận, còn nguyên từ lượt 1): WAYS_OUT ghi «Every way out of an address» nhưng là danh sách viết tay, không có phép đếm (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Vài cách đổi danh sách khi đang gõ dở trong hồ sơ chưa được kiểm tự động, nên nếu về sau chúng làm mất chữ thì có thể không ai thấy.
  Căn cứ: Hậu quả xấu nhất là mất đoạn chữ chưa lưu và phải gõ lại, nhưng hiện chưa có bằng chứng nào là đang xảy ra.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận trùng ô khác, còn nguyên từ lượt 1): ca «building» bấm liên kết nơi chốn thứ hai mà không khẳng định đó là toà (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Việc quay lại khi đang lọc theo một toà có thể chưa thật sự được kiểm riêng so với lọc theo dự án.
  Căn cứ: Lỗi nếu có chỉ làm danh sách hiện sai bộ lọc, không mất dữ liệu, chọn lại toà hoặc tải lại là được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case thiếu, còn nguyên từ lượt 1): E5(b) khai hai kịch bản khác nhau theo khổ và «đúng một lần ghi đã đi», nhưng bài chạy một kịch bản và không đếm lần ghi (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Trên điện thoại, trường hợp đang gõ dở rồi mới ghi cuộc gọi chưa được kiểm tự động, và số lần ghi cũng không được đếm.
  Căn cứ: Đây là khoảng trống trong việc kiểm chứ chưa phải lỗi đã thấy; nếu có lỗi thì người dùng mất đoạn chữ đang gõ và phải gõ lại.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **paths của E7 và E8 thiếu tệp mà chính phép đo phụ thuộc (second-press.ts, pending-address.test.ts) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Về sau, nếu phần chống bấm đúp bị đổi, hai kết quả kiểm có thể không được đánh dấu phải chạy lại và bị tin là vẫn đúng.
  Căn cứ: Không ảnh hưởng sản phẩm đang dùng và không mất hay lộ dữ liệu; rủi ro chỉ là tin vào một kết quả kiểm cũ, bổ sung sau rất rẻ.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (điểm-case rỗng): ca «the first read that works, after one that failed» không hề có lần đọc hỏng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Việc lọc đúng dự án sau khi tải lại một lần đọc hỏng chỉ còn một bài kiểm canh, nên nếu sau này hỏng thì dễ lọt hơn.
  Căn cứ: Hành vi vẫn còn một bài kiểm khác canh, không mất dữ liệu, và người dùng tải lại trang được; sửa bài kiểm sau cũng rẻ.
  file: `tests/bam-quay-lai/visit.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận không phân biệt được): loại «a keeper» lọc ra đủ mọi căn, bằng lúc không lọc (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này lọc theo người giữ bị mất khi quay lại, bài kiểm này sẽ không phát hiện.
  Căn cứ: Chưa thấy lỗi nào ở sản phẩm, không mất hay lộ dữ liệu; đổi dữ liệu mẫu của bài kiểm sau này là việc nhỏ.
  file: `tests/bam-quay-lai/page.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ô ma trận trùng ô khác): ca «building» bấm mục thứ hai của cột, không khẳng định đó là toà (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Trường hợp lọc theo một toà rồi quay lại có thể chưa thật sự được kiểm, nên nếu hỏng thì không ai hay trước khi phát hành.
  Căn cứ: Lọc theo toà và theo dự án cùng một kiểu bộ lọc, không mất dữ liệu, tải lại được; siết bài kiểm sau này rẻ.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận): WAYS_OUT ghi «Every way out» nhưng thiếu đường, không có phép đếm (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Một số đường rời hồ sơ đang gõ dở chưa được kiểm, nên nếu đường nào bắt đầu làm mất chữ chưa lưu thì có thể không bị phát hiện.
  Căn cứ: Hậu quả nếu xảy ra là mất chữ chưa lưu và phải gõ lại, nhưng chưa có lỗi nào được chỉ ra; bổ sung ca kiểm sau này được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E3 hứa «bài đếm đúng số ca» và «đúng ca của vế ấy đỏ, ca khác xanh», nhưng không bước nào đo hai điều đó (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Hồ sơ nói đã đếm đủ số trường hợp lọc và đã chứng minh mỗi lỗi chỉ làm đỏ đúng bài của nó, nhưng hai điều này chưa được đo.
  Căn cứ: Không ảnh hưởng sản phẩm và không đụng dữ liệu; người ký chỉ cần biết hai lời hứa ấy chưa có bằng chứng.
  file: `_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: E5(b) khai ca 360 «gõ ghi chú rồi ghi cuộc gọi», nhưng cả hai khổ chạy cùng một kịch bản gõ SAU khi ghi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Trường hợp đang gõ dở rồi mới ghi cuộc gọi trên điện thoại chưa được kiểm, cũng chưa kiểm cuộc gọi chỉ được ghi đúng một lần.
  Căn cứ: Nếu hỏng thì người dùng có thể mất chữ đang gõ hoặc thấy cuộc gọi ghi hai lần, nhưng chưa có lỗi nào được chỉ ra; thêm ca kiểm sau này được.
  file: `tests/e2e-db/bam-quay-lai.spec.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bam-quay-lai-giu-bo-loc/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
