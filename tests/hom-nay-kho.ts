// Row 14 (hom-nay): the screen's width in jsdom, which has no matchMedia. `phone` answers the 768 px query of
// usePhoneLayout (src/components/candidate/use-phone-layout.ts) as a phone would; otherwise as a wide screen.
export function setWidth(phone: boolean): void {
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
