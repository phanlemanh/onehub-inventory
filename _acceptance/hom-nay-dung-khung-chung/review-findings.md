# Review findings: hom-nay-dung-khung-chung (round 3)

## Trong hợp đồng

Không có phát hiện nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4 và E4B nay đo ngăn «Gửi cho khách» và nháp căn, nhưng `paths` không khai tệp sản phẩm nào của hai chỗ ấy (dáng lỗi lặp lại, quyết định 0056 luật L3)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì khác. Nhưng nếu sau này ai sửa ngăn «Gửi cho khách» hay phần nháp căn làm mất câu hỏi trước khi rời trang, bộ kiểm có thể không tự đo lại, và người dùng mất chữ đang gõ mà không ai biết trước.
  Căn cứ: Không làm mất hay lộ dữ liệu ở bản đang ship, rủi ro chỉ đến khi có lần sửa sau; ghi lại để người sửa sau biết phải đo lại, và vì dáng lỗi này đã lặp nên người ký cân nhắc theo luật chấm của kho.
  file: `_acceptance/hom-nay-dung-khung-chung/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Căn vừa bị để không ai giữ: câu báo ra «<mã căn> vừa được đổi cho .», thiếu tên và không nói đúng điều đã xảy ra**
  Người dùng thấy gì: Khi đang đổi người giữ căn mà người khác vừa chuyển căn về chưa ai giữ, câu báo bị cụt, dạng «S1-0703 vừa được đổi cho .», nên người dùng không hiểu chuyện gì vừa xảy ra.
  Căn cứ: Chỉ là một câu chữ sai trong tình huống hai người sửa cùng lúc khá hiếm, không mất hay lộ dữ liệu, người dùng mở lại hộp là làm tiếp được, và sửa sau không đắt.
  file: `src/modules/listings/ui/record-parts/keeper-change.tsx`
  severity: low
  Đề xuất: known-limits

- **Danh sách `paths` của năm phép đo thiếu chính tệp sản phẩm mà cách phá của chúng sửa; dáng lỗi này đã vá từng chỗ hai lần mà chưa quét cả lớp (quyết định 0056, luật L3) (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay lúc này. Rủi ro là sau một lần sửa sau, vài phần về ghi cuộc gọi và giá được coi là đã kiểm trong khi thật ra chưa kiểm lại.
  Căn cứ: Không mất hay lộ dữ liệu ngay, hậu quả chỉ đến nếu một thay đổi sau làm hỏng mà không ai kiểm lại; ghi thành hạn chế đã biết để người ký thấy, và vì đây là lỗi lặp lại theo luật chấm của kho nên người ký có thể đảo đề xuất.
  file: `_acceptance/hom-nay-dung-khung-chung/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Đổi sàn thất bại mà không báo gì, trong khi chữ đang gõ đã bị bỏ trước khi gọi máy chủ (r2)**
  Người dùng thấy gì: Đang gõ dở mà đổi sàn, chọn «Bỏ thay đổi» rồi việc đổi sàn bị hỏng (mất mạng, lỗi máy chủ, hết phiên), thì chữ đã mất, sàn vẫn như cũ và không có câu nào cho biết vì sao.
  Căn cứ: Người dùng đã tự chọn bỏ chữ và có thể đổi sàn lại, không lộ dữ liệu, chỉ gặp khi việc đổi sàn hỏng; việc không báo lỗi đã có từ trước, nay nặng hơn vì chữ mất trước, nên cần ghi rõ cho người ký.
  file: `src/app/(app)/company-switch.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không ghim thông điệp): left-while-saving xanh cả khi lần lưu HỎNG được báo là ĐÃ LƯU (r2 · tệp đã đổi)**
  Người dùng thấy gì: Hiện người dùng chưa gặp gì từ điểm này. Nếu sau này lần lưu hỏng bị báo nhầm là đã lưu khi người dùng đã đóng hộp, bộ kiểm có thể không phát hiện ra.
  Căn cứ: Đây là lỗ trong lớp bảo vệ chứ chưa phải lỗi người dùng thấy, nhưng nếu lỗi ấy xảy ra thì người dùng tin việc đã lưu trong khi chưa, nên phải ghi lại cho người ký biết.
  file: `tests/hom-nay-dung-khung-chung/left-while-saving.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): chốt BY_HAND đếm số dòng của pha-trinh-duyet.md, không đo chiều đỏ trong trình duyệt (r2)**
  Người dùng thấy gì: Người dùng không thấy gì trực tiếp. Một phần kiểm trên trình duyệt chỉ được thử làm hỏng bằng tay một lần, nên về sau nó có thể không còn bắt được lỗi mà không ai biết.
  Căn cứ: Mức nhẹ, không đụng dữ liệu người dùng, hồ sơ đã nói rõ là chạy tay một lần; ghi thành hạn chế đã biết là đủ.
  file: `_acceptance/hom-nay-dung-khung-chung/rang/chay.mjs`
  severity: low
  Đề xuất: known-limits

- **Mô-đun listings nay có hai hook khác nhau cùng tên `useRecordEdit`, và hai kiểu cùng tên `RecordEdit` (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Rủi ro chỉ ở người sửa sản phẩm sau này: hai phần khác việc mang cùng một tên nên dễ lấy nhầm.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là nợ dọn dẹp rẻ có thể làm sau, nên ghi lại là đủ.
  file: `src/modules/listings/ui/use-record-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **rowAfter bỏ qua mọi dòng còn lại của khung khi căn vừa gọi đã rời danh sách từ trước (r1)**
  Người dùng thấy gì: Khi căn đang mở đã rời danh sách từ trước rồi mới ghi cuộc gọi, lưu xong con trỏ có thể nhảy sang khung việc kia hoặc lên đầu trang, dù khung cũ còn dòng cần gọi.
  Căn cứ: Ca hiếm, cuộc gọi vẫn được lưu và không mất dữ liệu, người dùng chỉ cần bấm lại vào dòng muốn làm tiếp.
  file: `src/modules/workspace/ui/today-state.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «Bỏ thay đổi» ở ô tìm, Ctrl+K, phím / và Lùi chỉ đo thứ biến mất, không đo nơi tới (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Nhưng nếu sau này chọn «Bỏ thay đổi» chỉ đóng khung mà không đi tới nơi đã bấm, bộ kiểm tự động có thể không phát hiện.
  Căn cứ: Hiện không mất dữ liệu và người dùng bấm lại là đi được; bổ sung phép đo sau này rẻ.
  file: `tests/e2e/roi-trang-hoi-truoc.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, thiếu đối chứng dương): `parts()` có thể rỗng mà cả hai vế về phần của căn vẫn xanh (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào với người dùng. Bài kiểm trên trình duyệt có thể báo đạt mà chưa thật sự xem các phần hồ sơ của căn còn hay đã mất khi trang đọc lại.
  Căn cứ: Chỉ là độ chắc của phép đo, đã có một bài kiểm cặp đôi giữ cùng điều ấy, và bổ sung sau rất rẻ.
  file: `tests/e2e-db/hom-nay-doc-lai.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật của các mục mới vòng này

### E4 và E4B: `paths` thiếu tệp sản phẩm của ngăn gửi và nháp căn

Vị trí: `_acceptance/hom-nay-dung-khung-chung/evals.yaml:65`. Mức: medium. Nguồn: conventions.

Commit f1ff0716a thêm vào E4 (`tests/hom-nay-dung-khung-chung/leave-page.test.tsx`) và E4B (`tests/e2e/roi-trang-hoi-truoc.spec.ts`) các ca gõ lời ở ngăn gửi, và ở E4 thêm ca nháp căn mở bằng mã. Các ca này xanh hay đỏ là do mã ở ngoài khung: `src/modules/sharing/ui/copy-panel.tsx` (`MessageLeave` gọi `useRecordLeave(leave)`, tức là chỗ báo cho khung rằng có chữ sẽ mất; ô `#copy-message` cũng ở đây), `src/components/candidate/row-pick.tsx` (đọc `useSendOpen`), `src/modules/listings/ui/record-parts/draft-unit.tsx` (`useDraftSeed`, chỗ mã vừa gõ bị thay) và `src/modules/listings/ui/listing-record-draft.tsx`. Commit ấy chỉ đổi `expected` của hai phép, không đổi dòng `paths` (E4 dòng 65, E4B dòng 76). Tìm trong cả `evals.yaml` các chuỗi copy-panel, modules/sharing, row-pick, draft-unit, listing-record-draft, data-region: 0 dòng khớp.

Hậu quả: sau này ai sửa `copy-panel.tsx` làm mất câu hỏi khi Lùi (đúng lỗi AC-4 vừa chữa) thì kết quả cũ của E4 và E4B vẫn được coi là còn mới, không chạy lại.

Đây là dáng lỗi vòng hai đã nêu. Dòng quyết định d-20261228T184554Z-68 nói đã quét cả lớp, nhưng cách quét chỉ gom các tệp mà cách phá sửa, nên không thấy tệp mà ca mới dựa vào. Luật L3 của `wiki/decisions/0056-luat-cham-bai-do.md` đòi quét cả lớp khi dáng lỗi lặp lại. Cần khai thêm các tệp trên cho E4, phần ngăn gửi cho E4B, và mở cách quét sang tệp sản phẩm mà ca kiểm đi qua.

Ngoài hợp đồng vì: danh sách tệp mà phép đo theo dõi để biết khi nào phải chạy lại không do AC nào quy định, và hành vi hỏi trước khi rời (AC-4) không bị chỉ ra là hỏng.

### Căn không còn ai giữ: câu báo cụt

Vị trí: `src/modules/listings/ui/record-parts/keeper-change.tsx:142`. Mức: low. Nguồn: bugs.

Vòng này sửa dòng 319-322 để nhận ca «không ai giữ» (tên trống trong câu trả lời 409, keeper null khi đọc lại), nên «Mở lại» nay lưu được. Nhưng câu báo cho đúng ca ấy vẫn sai.

Đường đi: `app.change_list_agent` (`db/migrations/054`, nhánh `v_keeper is distinct from p_from`) trả `changed` với `v_name` null khi căn không còn ai giữ. `keeper.ts` dòng 158 đổi thành `keeper: { name: "" }`. `changeOverHttp` giữ `name: ""`. `changeWords` dòng 142 gọi `KEEPER_COPY.changedMeanwhile(unit, "")`, và `keeper-copy.ts` dòng 26 cho ra «S1-0703 vừa được đổi cho .».

Cách gặp: người A mở hộp «Đổi người giữ» khi căn do P giữ; người B chuyển căn về «Chưa ai giữ»; A bấm lưu. Câu cụt hiện trong hộp. Nếu A đã đóng hộp lúc đang lưu, câu ấy hiện ở thông báo có «Mở lại» và lại ở dòng lỗi của hộp khi mở lại (`errors: { form: said }`).

Ca mới ở `tests/hop-hoi/bang-hang.test.tsx` («the answer says nobody keeps it now») chỉ xét thân yêu cầu gửi đi, không xét câu báo, nên vẫn xanh. Câu chữ có từ hàng 18d. Tìm bằng cách đọc mã, chưa chạy trên trình duyệt.

Ngoài hợp đồng vì: đây là câu báo của hộp «Đổi người giữ» khi có người khác đổi trước; không AC nào phủ câu này (AC-3 chỉ nói về lưu cuộc gọi).

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
