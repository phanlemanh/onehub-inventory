// Row 14 (hom-nay): the screen's width in jsdom, which has no matchMedia. `phone` answers the 768 px query of
// usePhoneLayout (src/components/candidate/use-phone-layout.ts) as a phone would; otherwise as a wide screen. On a wide
// screen Today opens a unit in the app's record frame, which watches the size of the list beside it (0110).
import { watchesSizes } from "./support/size-observer";

export function setWidth(phone: boolean): void {
  watchesSizes();
  window.matchMedia = ((query: string) => ({
    matches: phone && query.includes("max-width: 767px"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
