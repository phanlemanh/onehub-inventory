// The shared wait while the page's loading frame stands. On the dev server, when the page's scripts come late, React takes
// the drawn page back for the loading frame (src/app/(app)/loading.tsx) and draws it again a moment later. The frame has
// every mark of a hydrated page and no heading, so a test that read then saw none (measured 31/12: 16 of 16). On pages
// served here:
// - the wait as it was (`pageReady` alone) returns while the frame stands, and the title recipe is red on that page;
// - the shared wait returns once the frame is gone, and the same recipe is green;
// - a page drawn before the frame, and drawn again after it, is awaited to the second drawing;
// - a region the page brings after the frame is awaited too;
// - a frame that never goes is red with its own words.
import { expect, test, type Page } from "@playwright/test";

import { FRAME } from "../../tools/e2e_templates/recipes";
import { waitReady } from "../../tools/e2e_templates/runner";
import { pageReady } from "./sua-trang";

const TITLE = FRAME.find((r) => r.id === "tieu-de")!;
const HEADING = "Bảng hàng";
/** How long the frame stands, far longer than a read takes. */
const FRAME_MS = 1500;

/** A hydrated page that shows the loading frame, then `after` runs in it with its <main> as `main`. */
const FRAMED = (
  after: string,
) => `<!doctype html><html data-hydrated><head><meta charset="utf-8"><title>${HEADING}</title></head>
<body><main><div data-slot="page-skeleton"></div></main><script>
const main = document.querySelector("main");
const taken = (node) => { node.__reactFiber$thu = {}; return node; };
taken(main);
${after}
</script></body></html>`;
const DRAWN = `main.innerHTML = "<h1>${HEADING}</h1>"; taken(main.firstChild);`;

async function open(page: Page, after: string): Promise<void> {
  await page.route("**/thu-khung-cho", (r) =>
    r.fulfill({ contentType: "text/html", body: FRAMED(after) }),
  );
  await page.goto("/thu-khung-cho");
}
const readTitle = (page: Page) =>
  TITLE.check({
    page,
    screen: "inventory",
    title: HEADING,
    cpu: 0,
    mode: "co-phien",
    errors: [],
  } as Parameters<typeof TITLE.check>[0]);

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "do o kho 1440");
});

test("red direction: the wait as it was returns on the loading frame, and the title is read as none", async ({
  page,
}) => {
  await open(page, "");
  await pageReady(page, { el: page.locator("main") });
  await expect(readTitle(page)).rejects.toThrow(`inventory: tieu-de — mong "${HEADING}", thay []`);
});

test("the shared wait returns once the frame is gone, and the title is there", async ({ page }) => {
  await open(page, `setTimeout(() => { ${DRAWN} }, ${FRAME_MS});`);
  await waitReady(page);
  await readTitle(page);
});

test("a region that comes after the frame is awaited until it is hydrated", async ({ page }) => {
  await open(
    page,
    `setTimeout(() => {
      ${DRAWN}
      const region = document.createElement("section");
      region.dataset.slot = "data-region";
      main.append(taken(region));
      setTimeout(() => region.setAttribute("data-hydrated", ""), ${FRAME_MS});
    }, ${FRAME_MS});`,
  );
  await waitReady(page);
  expect(await page.locator('[data-slot="data-region"][data-hydrated]').count()).toBe(1);
});

test("a page drawn once, taken back for the frame, then drawn again is awaited to its second drawing", async ({
  page,
}) => {
  // The first drawing is the server's: <main> is taken over by then, the page inside its loading boundary is not yet.
  await open(
    page,
    `main.innerHTML = "<h1>${HEADING}</h1>";
    setTimeout(() => { main.innerHTML = '<div data-slot="page-skeleton"></div>'; }, ${FRAME_MS});
    setTimeout(() => { ${DRAWN} main.dataset.drawn = "2"; }, ${FRAME_MS * 2});`,
  );
  await waitReady(page);
  expect(await page.locator("main").getAttribute("data-drawn")).toBe("2");
});

test("a frame that never goes is red, and says so", async ({ page }) => {
  await open(page, "");
  await expect(waitReady(page, 2000)).rejects.toThrow("the page's loading frame still stands");
});
