// The place of a photo on its way (row ZL-7): it has to be seen on what lies behind it, and to have the shape the photo will have.
// The colours are painted one over the other as the browser paints them. What beats inside the place may be of any grey: it is
// the place itself, by its ground or by its line, that has to stand out.
import type { Locator } from "@playwright/test";

/** How far the place stands from what is behind it, as WCAG counts contrast. The same colour is 1. */
const SEEN = 1.2;

/** What is wrong with the places around these skeletons, each in its own words; nothing when all are seen and in shape. */
export async function waitingProblems(skeletons: Locator, square: boolean): Promise<string[]> {
  const read = await skeletons.evaluateAll((all) => {
    const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext(
      "2d",
      { willReadFrequently: true },
    )!;
    /** How light it is once these are laid over each other. */
    const light = (colours: string[]) => {
      for (const colour of ["white", ...colours]) {
        pen.fillStyle = colour;
        pen.fillRect(0, 0, 1, 1);
      }
      const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((of) => {
        const c = of / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    return all.map((skeleton) => {
      const place = skeleton.parentElement!;
      const behind: string[] = [];
      for (let up = place.parentElement; up; up = up.parentElement)
        behind.unshift(getComputedStyle(up).backgroundColor);
      const { backgroundColor: ground, borderTopColor, borderTopWidth } = getComputedStyle(place);
      const back = light(behind) + 0.05;
      const seen = [[...behind, ground]];
      if (Number.parseFloat(borderTopWidth) >= 1) seen.push([...behind, ground, borderTopColor]);
      const contrast = Math.max(
        ...seen.map((colours) => light(colours) + 0.05).map((of) => Math.max(of / back, back / of)),
      );
      const { width, height } = place.getBoundingClientRect();
      return { contrast, width, height };
    });
  });
  if (read.length === 0) return ["no waiting photo found to measure"];
  return read.flatMap(({ contrast, width, height }, n) => [
    ...(contrast < SEEN ? [`waiting photo ${n + 1} unseen: ${contrast.toFixed(2)}`] : []),
    ...(width < 90 || height < 90 || (square && Math.abs(width - height) > 1)
      ? [`waiting photo ${n + 1} out of shape: ${Math.round(width)} × ${Math.round(height)}`]
      : []),
  ]);
}
