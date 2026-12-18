// The duplicate conditions of the grading bench of siet-bai-kiem-hai-phan-tu (plan Task 1). Each condition is a list of
// edits `{ tep, cu, moi }` made ONLY in the throwaway copy that ban-sao.mjs builds: `cu` must occur exactly once in
// `tep`, or the bench stops with «điều kiện không đặt được: <tep>». Nothing here touches the repository's own tree.

const LAYOUT = "src/app/layout.tsx";
const LAYOUT_CU = "      <body>\n        <ThemeProvider>";
const CSS = "src/app/globals.css";
const CSS_CU = '@import "../styles/onehub.css";';

/**
 * A script that runs as the body is parsed. It puts a second copy of `sel` on the page: inside a hidden block
 * `<div hidden id="S:9">` (as a streamed boundary is), or, with `hidden: false`, beside the real one. The block is
 * removed when a real CSS animation of `ms` ends — on an off-screen element, because a hidden element runs no
 * animation and Playwright's fake clock does not drive CSS. `from` says when that animation starts: `load` (the
 * window's load event), `real` (as soon as the real element is on the page). `early` puts the block in before the
 * real element exists (at DOMContentLoaded, while a slow page still waits for its server), as a bare `tag` carrying
 * the page title, and starts the animation once the real element shows. `ms: null` keeps the copy for good.
 */
function blockScript({ sel, hidden, ms, from, tag = null }) {
  const config = JSON.stringify({ sel, hidden, ms, from, tag });
  const source = `(() => {
  const C = ${config};
  const style = document.createElement("style");
  style.textContent = "@keyframes ban-sao-dong-ho { from { opacity: 1 } to { opacity: 1 } }";
  document.head.appendChild(style);
  let block = null;
  const real = () =>
    [...document.querySelectorAll(C.sel)].find(
      (el) => !el.closest('[id="S:9"]') && !el.hasAttribute("data-ban-sao"),
    );
  const clock = () => {
    if (C.ms === null) return;
    const t = document.createElement("i");
    t.style.cssText =
      "position:fixed;left:-9999px;top:0;width:1px;height:1px;animation:ban-sao-dong-ho " + C.ms + "ms linear";
    t.addEventListener("animationend", () => {
      if (block) block.remove();
      t.remove();
    });
    document.body.appendChild(t);
  };
  const whenReal = (run) => {
    if (real()) return run();
    const mo = new MutationObserver(() => {
      if (real()) {
        mo.disconnect();
        run();
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  };
  const put = (node) => {
    block = document.createElement("div");
    if (C.hidden) {
      block.hidden = true;
      block.id = "S:9";
    }
    node.setAttribute("data-ban-sao", "");
    block.appendChild(node);
    document.body.appendChild(block);
  };
  if (C.from === "early") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        const node = document.createElement(C.tag);
        node.textContent = document.title.split(" · ")[0];
        put(node);
        whenReal(clock);
      },
      { once: true },
    );
    return;
  }
  whenReal(() => {
    put(real().cloneNode(true));
    if (C.from === "load" && document.readyState !== "complete")
      addEventListener("load", clock, { once: true });
    else clock();
  });
})();`;
  return [
    {
      tep: LAYOUT,
      cu: LAYOUT_CU,
      moi: `      <body>\n        <script dangerouslySetInnerHTML={{ __html: ${JSON.stringify(source)} }} />\n        <ThemeProvider>`,
    },
  ];
}

/** The photo tab that is closing is held `ms` by a finite animation: the library removes it only when it ends. */
function holdTab(ms) {
  return [
    {
      tep: CSS,
      cu: CSS_CU,
      moi: `${CSS_CU}
@keyframes ban-sao-giu-ngan { from { opacity: 1 } to { opacity: 1 } }
[data-slot="record-photo-manager"] [data-slot="tabs-content"][inert] { animation: ban-sao-giu-ngan ${ms}ms linear; }`,
    },
  ];
}

const SKELETON = '[data-slot="region-skeleton"]';

export const DIEU_KIEN = {
  "giu-ngan-800": holdTab(800),
  "giu-ngan-60s": holdTab(60_000),
  // The list answer for the screen leaves out the Private photos, whoever asks.
  "khong-anh-noi-bo": [
    {
      tep: "src/modules/listings/photos-http.ts",
      cu: "return Response.json({ photos });",
      moi: 'return Response.json({ photos: photos.filter((p) => p.permission === "Public") });',
    },
  ],
  "khoi-khung-800": blockScript({ sel: SKELETON, hidden: true, ms: 800, from: "load" }),
  "khoi-khung-7s": blockScript({ sel: SKELETON, hidden: true, ms: 7000, from: "load" }),
  "hai-khung-ngoai": blockScript({ sel: SKELETON, hidden: false, ms: null, from: "real" }),
  "khoi-h1-800": blockScript({ sel: "h1", hidden: true, ms: 800, from: "real" }),
  "khoi-h1-muon": blockScript({ sel: "h1", hidden: true, ms: 800, from: "early", tag: "h1" }),
  "hai-h1": blockScript({ sel: "h1", hidden: false, ms: null, from: "real" }),
  // The slow proto page answers so late that the title shows about 12 s after the test starts waiting for it.
  "tieu-de-12s": [
    {
      tep: "src/app/(app)/proto/[slug]/page.tsx",
      cu: "const SLOW_MS = 4000;",
      moi: "const SLOW_MS = 14000;",
    },
  ],
};
