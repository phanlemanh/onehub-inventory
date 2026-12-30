/**
 * A press made by a test keeps the time of the page, as one of a person does: jsdom writes the hour of the day on it, and a
 * clock that stands still is not read at all. Called once in a file that has presses timed (own-press.ts, second-press.ts).
 */
export function pressesKeepTime(): void {
  const made = new WeakMap<Event, number>();
  Object.defineProperty(Event.prototype, "timeStamp", {
    configurable: true,
    get(this: Event) {
      if (!made.has(this)) made.set(this, performance.now());
      return made.get(this)!;
    },
  });
}
/** The press was made at `at`, and the page, busy, hears of it now. */
export const pressedAt = <E extends Event>(event: E, at: number): E =>
  Object.defineProperty(event, "timeStamp", { value: at });
/** What comes up is drawn in the next frame, and the time to read it counts from there. */
export const FRAME_MS = 16;
