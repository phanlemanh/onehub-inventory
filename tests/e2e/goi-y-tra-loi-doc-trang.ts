// What the page holds, drawn or not. The inbox leaves messages outside the window undrawn (`content-visibility`), and `innerText`
// says nothing of those: a word that must not be on the page is looked for here too (row ZL-6).
import type { Page } from "@playwright/test";

/** The words of every element, each once. Scripts and styles are no part of what the page says; a hidden part is. */
export const heldOn = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const parts = [...document.body.querySelectorAll("*")].filter(
      (el) => !el.closest("script, style") && !el.querySelector("script, style"),
    );
    return [...new Set(parts.map((el) => (el.textContent ?? "").trim()))].filter(Boolean);
  });
