// Row hom-nay-dung-khung-chung: the frame of a closed record is drawn 150 ms more while it fades (record-panel.tsx). A case
// about that time would race the clock, and lose on a busy machine: here the fade waits until the case lets it end.
import { act } from "@testing-library/react";
import { expect, onTestFinished, vi } from "vitest";

/** `LEAVE_MS` of the frame. Another number there holds nothing here, and the case is red when it lets the fade end. */
const FADE_MS = 150;
const FRAME = "/components/candidate/record-panel.tsx";
/** Whether the frame itself starts the timer: others of the page may be as long. */
const byFrame = () => new Error().stack?.includes(FRAME) === true;

/** Call it before the frame closes. The fade lasts until the function it returns is called; every other timer runs as ever. */
export function holdFade(): () => Promise<void> {
  const start = globalThis.setTimeout;
  const stop = globalThis.clearTimeout;
  const held = new Map<unknown, () => void>();
  const starts = vi.spyOn(globalThis, "setTimeout").mockImplementation(((
    done: () => void,
    ms?: number,
    ...rest: unknown[]
  ) => {
    if (ms !== FADE_MS || !byFrame()) return start(done, ms, ...(rest as []));
    const timer = start(() => {}, 0);
    held.set(timer, done);
    return timer;
  }) as typeof setTimeout);
  const stops = vi.spyOn(globalThis, "clearTimeout").mockImplementation((timer) => {
    held.delete(timer);
    stop(timer);
  });
  onTestFinished(() => {
    starts.mockRestore();
    stops.mockRestore();
  });
  return async () => {
    expect(held.size, "không giữ được đúng một lần mờ của khung").toBe(1);
    const [ends] = [...held.values()];
    held.clear();
    await act(async () => ends!());
  };
}
