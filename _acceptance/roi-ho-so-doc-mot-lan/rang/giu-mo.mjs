// E2 of roi-ho-so-doc-mot-lan: a copy of the spec whose page does not let the panel close once «Ở lại» was pressed.
// The first half of the test needs a working «Đóng» (it must ask), so the button is held only after that.
import { readFileSync, writeFileSync } from "node:fs";

const [from, to] = process.argv.slice(2);
const text = readFileSync(from, "utf8");
const at = 'test.describe("rời khi đang sửa", () => {\n';
if (text.split(at).length !== 2) {
  console.error("giu-mo: không tìm thấy khối «rời khi đang sửa»");
  process.exit(2);
}
const hold = `  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      const on = (slot: string, e: Event) => (e.target as Element).closest?.(\`[data-slot="\${slot}"]\`) !== null;
      addEventListener("click", (e) => {
        if (on("record-leave-stay", e)) sessionStorage.setItem("giu-mo", "1");
        else if (on("record-panel-close", e) && sessionStorage.getItem("giu-mo")) e.stopImmediatePropagation();
      }, true);
    }),
  );
`;
writeFileSync(
  to,
  text.replace(at, () => at + hold),
);
