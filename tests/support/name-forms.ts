// Forms of a person's name as sheets type them, for the measures of row NT-E (E1 (b2), (b5)). The people are made up:
// «Mẫu» and «Thử», and lists of common Vietnamese surnames and given names that belong to nobody.
const words = (s: string) => s.split(" ");

export const PLACEHOLDER_NAMES = ["Mẫu", "Thử"];
export const HONORIFICS = words("anh chị cô chú ông bà em bác dì cậu thím mợ thầy");
export const JOINS = [" ", "-", " - ", " / ", "--", "_", ".", ". "];
export const SURNAMES = words(
  "Nguyễn Trần Lê Phạm Hoàng Huỳnh Phan Vũ Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý Đinh Trịnh Tạ Mai Đào Cao Lương Tô Hà Lâm Châu Trương Thái Quách Kiều Tăng Vương Đoàn",
);
const GIVEN_NAMES = words(
  "Ái An Anh Ánh Ân Bách Bảo Bắc Bích Bình Cảnh Cẩm Cần Cường Châu Chi Chiến Chính Chung Công Cúc Cương Danh Dân Diễm Diệp Diệu Dũng Dung Duy Duyên Dương Đại Đan Đào Đạt Đăng Đình Định Đoàn Đông Đồng Đức Giang Giàu Hà Hải Hạnh Hảo Hân Hằng Hậu Hiên Hiển Hiền Hiệp Hiếu Hoa Hoà Hoài Hoan Hoàn Hoàng Hồng Huân Huệ Hùng Huy Huyền Hưng Hương Hường Kha Khải Khang Khánh Khiêm Khoa Khôi Khuê Kiên Kiệt Kim Kỳ Lan Lâm Lê Liên Liễu Linh Loan Long Lộc Lợi Luân Luận Lương Ly Lý Mạnh Mai Mận Mẫn Minh My Mỹ Na Nam Năm Nga Ngân Ngát Nghĩa Ngọc Nguyên Nguyệt Nhã Nhàn Nhân Nhật Nhi Nhiên Nhung Như Ninh Oanh Phát Phi Phong Phú Phúc Phước Phương Phượng Quang Quân Quế Quốc Quý Quyên Quyết Quỳnh Sang Sâm Sen Sinh Sơn Sương Tài Tám Tâm Tân Tấn Tây Thạch Thái Thanh Thành Thảo Thắm Thắng Thế Thi Thiên Thiện Thịnh Thoa Thọ Thông Thơ Thơm Thu Thuận Thuỳ Thuỷ Thuý Thư Thương Tiên Tiến Tín Tình Tịnh Toàn Tố Trang Trâm Trân Trí Trinh Trọng Trung Trúc Trường Trưởng Tú Tuân Tuấn Tuệ Tùng Tuyên Tuyền Tuyết Tường Tươi Uyên Vân Văn Vi Viên Việt Vinh Vĩnh Vũ Vương Vượng Vy Xuân Yên Yến Ba Bảy Chín Đủ Phấn",
);
/** 245 surnames and given names, each once. */
export const PERSON_WORDS: readonly string[] = [...new Set([...GIVEN_NAMES, ...SURNAMES])];

export const withoutMarks = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");

/** Every form of the two made-up names: honorifics, surnames, joiners, capitals, short names, a number beside them. */
export function nameForms(): string[] {
  const out: string[] = [];
  for (const g of PLACEHOLDER_NAMES) {
    for (const j of JOINS)
      for (const n of [g, `Nguyễn${j}Văn${j}${g}`, `Trần${j}${g}`]) {
        out.push(n, withoutMarks(n), n.toLowerCase(), n.toUpperCase());
        for (const h of HONORIFICS) {
          const named = `${h} ${n}`;
          out.push(named, withoutMarks(named), named.toUpperCase(), `${h}: ${n}`);
          out.push(`gọi ${named} trước 9h`);
        }
      }
    for (const s of SURNAMES) out.push(`${s} ${g}`, withoutMarks(`${s} ${g}`));
    out.push(`A. ${g}`, `N.V.${g}`, `anh Ng. V. ${g}`, `${g} (vợ)`);
    out.push(`${g} 0900 000 012`, `A1-10 ${g}`, `${g} 4 tỷ`);
  }
  return [...new Set(out)];
}
