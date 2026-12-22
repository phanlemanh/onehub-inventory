# DT-10 — Đo đúng phần khách nhận được

Hợp đồng: `_acceptance/do-dau-ra-trang-khach/contract.md`. Sổ lựa chọn: `_acceptance/do-dau-ra-trang-khach/decisions.jsonl`.

## Hiện trạng, đo ngày 22/12 trên main `d2639df8`

- **Không trường nội bộ nào đang lộ.** Đổi lần lượt giá trị của từng trường nội bộ (52 của tin rao, 24 của căn trong danh
  mục), phần khách nhận không đổi một ký tự.
- **Phép đo hiện có không thấy được chỗ lộ mới.** Gieo thử ba chỗ lộ vào dữ liệu công khai của căn, mỗi lần một chỗ: số nhà
  (`streetNumber`), mã căn (`unitNumber`), diện tích đất (`lotSizeArea`). Cả ba lần, 45 ca của
  `tests/chep-cho-khach-luat-an.test.ts` vẫn xanh. Có ba lý do:
  1. phép quét chỉ đọc chữ chép, không đọc dữ liệu công khai mà chữ ấy được dựng từ đó;
  2. căn danh mục trong bài mang sáu trường chép tay, không có số nhà và tên đường;
  3. trường số và trường chọn nhận một chuỗi canh, nên hàm đọc số bỏ chuỗi ấy đi: lộ thật mà bài không thấy.
- **Danh sách trường công khai không điều khiển gì.** `PUBLIC_UNIT_FIELDS` và `publicUnit` là hai chỗ viết tay, không chỗ nào
  đọc chỗ kia.

## «Trang khách» là gì ở sản phẩm hôm nay

Quyết định [0078](../../../wiki/decisions/0078-bo-trang-khach-gui-qua-chep-hoac-zalo.md) đã bỏ trang khách. Khách nhận chữ chép và
ảnh. Sản phẩm chưa gửi căn qua Zalo, nên chữ chép là đường chữ duy nhất. Vì vậy hàng này đo năm lớp đầu ra có thật, theo đúng thứ tự dữ liệu đi qua:

| Lớp                                                                           | Ở đâu                               | Vai                                      |
| ----------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------- |
| Dữ liệu công khai của căn                                                     | `publicUnit`                        | thứ một trang khách, nếu có lại, sẽ nhận |
| Chữ của căn                                                                   | `publicUnitText`                    | thứ khách đọc                            |
| Bản chép qua cửa chép                                                         | `customerCopies`                    | bỏ căn không gửi được rồi mới dựng chữ   |
| Bản chép màn Bảng hàng đưa cho ngăn «Gửi cho khách», và chữ của «Chép tất cả» | `inventorySendInput`, `copyAllText` | thứ vào bộ nhớ tạm                       |

Ảnh gửi kèm đã có phép đo riêng ở hàng 16a (E3), hàng này không đo lại.

## Danh sách và hàm dựng về một chỗ

`PUBLIC_UNIT_FIELDS` giữ nguyên tên và dạng chữ (phép đo đã ký của DT-4 đọc nó). `publicUnit` thôi viết tay từng trường: nó đi
qua danh sách, mỗi trường có đúng một hàm đọc trong một bảng kiểu `{ [trường của danh sách]: hàm đọc }`. Kiểu `PublicUnit` suy từ
bảng ấy.

- Trường có hàm đọc mà không có trong danh sách: không ra ngoài.
- Trường có trong danh sách mà thiếu hàm đọc: kiểm kiểu của kho báo lỗi.
- Bỏ một trường khỏi danh sách: nó biến khỏi dữ liệu công khai.

Chữ khách đọc không đổi một ký tự. Không thêm và không bớt trường công khai nào.

## Cách đo: đổi giá trị, so đầu ra

Với mỗi trường nội bộ, dựng đầu ra hai lần từ cùng một căn, chỉ khác giá trị của đúng trường ấy. Hai đầu ra phải giống hệt nhau.
Khác nhau nghĩa là trường ấy tới được khách, và phép đo gọi tên nó: `internal field reached the customer: <lớp> <thực thể>.<trường>`.

So hai lần dựng thì bắt được cả giá trị đã đổi dạng (số viết theo kiểu Việt, mã lựa chọn đổi thành nhãn), là thứ phép tìm chuỗi canh
bỏ sót.

- **Danh sách trường rút lúc chạy** từ kiểu sinh ra của ontology (`Listing`, `Unit`), nên trường thêm sau tự vào phép đo.
- **Giá trị đúng kiểu**: chữ, số, ngày, đúng hay sai, hai lựa chọn khác nhau của trường chọn, trường riêng của sàn (`[Tên]`,
  `0900 000 001`). Gặp kiểu chưa biết thì phép đo đỏ và gọi tên trường, không bỏ qua.
- **Hai căn gốc**: một căn đủ mọi ô công khai, một căn trống mọi ô công khai không bắt buộc. Căn trống bắt được lối dự phòng kiểu «diện
  tích trống thì lấy diện tích đất», thứ không bao giờ chạy ở căn đủ.
- **Số tầng** là đầu vào của nấc tầng nên không so được bằng cách trên: hai tầng cùng nấc («15A», «16») phải cho đầu ra như nhau ở mọi lớp.
- **Trường quyết căn có gửi được không** (`standardStatus`): ở hai lớp bản chép chỉ có một giá trị cho căn đi qua, nên không đổi
  được; nó được đo ở hai lớp dữ liệu công khai và chữ.
- **Đường thật từ danh mục**: ở lớp màn, căn danh mục mang đủ 29 trường, kể cả số nhà và tên đường, đi qua đúng hàm gom giá trị danh
  mục của Bảng hàng.

Năm trường danh mục và chín trường tin rao là đầu vào công khai đã duyệt; danh sách đầu vào ấy viết một lần trong phép đo.

## Chiều đỏ

Mỗi phép đo chạy cả trên bản chép đã phá của chính tệp nguồn, trong cùng bài, nên chiều đỏ chạy lại ở mọi lượt kiểm của kho:

- bản chép cho mọi trường ra ngoài → phép đo gọi tên đủ mọi trường nó quét;
- gieo số nhà, mã căn, diện tích đất, từng cái → đúng một tên ở lớp bị gieo; bỏ ra → xanh;
- cửa chép, màn hay «Chép tất cả» tự nối thêm mã căn → đỏ ở đúng lớp ấy và các lớp đọc tiếp từ nó;
- ô trống lấy một trường nội bộ thay vào → đỏ ở căn trống;
- số tầng thô ra dữ liệu hay ra bản chép của màn → đỏ;
- kiểu sinh ra có thêm một trường mới → trường ấy vào phép đo và bị gọi tên khi lộ.

## Tệp chạm

- Sửa: `src/modules/sharing/public-unit.ts`.
- Thêm: `tests/do-dau-ra-trang-khach.test.ts`, `tests/support/customer-output.ts`, một mục nhật ký wiki.
- Không chạm `customer-copy.ts`, `chep-cho-khach-luat-an.test.ts`, `send-units.ts` dù hàng dự kiến: không cần, và giữ nguyên bài đã
  ký của 16a. Không chạm `src/modules/sharing/ui/`, trong đó có tệp dãy H đang sửa.

## Ngoài phạm vi

Khách thấy tên đường hay địa chỉ tới mức nào (mục chờ DTH1); giá trị nội bộ do người dùng tự gõ vào một ô công khai, ví dụ gõ số nhà vào ô
Toà; lời nhắn người gửi tự viết; Đã gửi; Zalo.
