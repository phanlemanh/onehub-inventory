// Everything the message frame of the inbox holds, wherever its messages stand. The words only a screen reader says, and every hidden
// part, are read on purpose: what must not be on the page must not be there either.
import type { Page } from "@playwright/test";

export const inFrame = (page: Page) =>
  page.evaluate(() => {
    const frames = [...document.querySelectorAll('[data-slot="message-scroller-viewport"]')];
    return {
      /** Every word, in the order of the page. */
      words: frames.map((frame) => frame.textContent).join("\n"),
      /** The words of every element by itself, for what must not stand there alone. */
      parts: frames.flatMap((frame) =>
        [...frame.querySelectorAll("*")].map((el) => el.textContent.trim()),
      ),
    };
  });
