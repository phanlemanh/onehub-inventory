// What each standard field means, told to the column guess (row NT-E, AC-6): from ontology/glossary.md where the field
// or its concept is defined there, otherwise from its label and its RESO meaning. Without these words the model took a
// project's name for a building (first real measurement, 2026-12-16). The type makes a field without a meaning fail.
import type { StandardTarget } from "./targets";

export const FIELD_MEANINGS: Record<Exclude<StandardTarget, "unitCode">, string> = {
  // The glossary puts a low-rise row (dãy) at the building level of the shared CATALOG. A «dãy» column of an imported
  // file is another matter: the owner keeps it a field of the company's own (Hỏi-2 of nap-tep-ghep-cot-theo-chuan), and
  // row NT-G leaves moving it to the standard field for later. The row that does so changes these words with it.
  "Unit.buildingName":
    "toà hay block nằm trong một dự án. Tên dự án, khu đô thị, phân khu, dãy hay mã dãy KHÔNG phải toà: đó là trường riêng",
  "Unit.livingArea": "diện tích của căn hay lô, m2",
  "Unit.bedroomsTotal": "số phòng ngủ",
  "Unit.directionFaces": "hướng của căn: Đông, Tây, Nam, Bắc",
  "Unit.floor": "số tầng của căn",
  "Unit.propertySubType": "loại hình: căn hộ, nhà phố, biệt thự, shophouse",
  "Listing.listPrice": "giá đang chào bán, hay giá đang chào thuê",
  "Listing.feeInclusion": "giá chào đã gồm thuế phí hay chưa",
  "Listing.standardStatus": "trạng thái của lần chào: còn hàng, đang giữ, đã bán, ngừng",
  "Listing.withdrawnReason": "vì sao ngừng chào",
  "Listing.closePrice": "giá đã chốt khi bán hay cho thuê xong",
  "Listing.closeDate": "ngày bán hay cho thuê xong",
  "Listing.furnished": "tình trạng nội thất",
  "Listing.occupantType": "ai đang ở căn: chủ, người thuê, hay để trống",
  "Listing.legalStatus": "pháp lý, giấy tờ của căn",
  "Listing.financing": "căn đang vay hay không vay",
  "Listing.lastConfirmedAt": "ngày xác nhận lần cuối là thông tin còn đúng",
};
