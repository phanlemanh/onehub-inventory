import { afterEach, beforeEach } from "vitest";

// Row hop-hoi-mot-cach-tra-loi, E18: the machine stands still on purpose, "before" the next frame is drawn or right
// "after" it was, for so many milliseconds (STALL=before:80). A press test that counts on a quick machine goes red here.
const [when, long] = (process.env["STALL"] ?? "before:0").split(":") as [string, string];
const now = performance.now.bind(performance);
const later = globalThis.setTimeout;
const stall = () => {
  for (const end = now() + Number(long); now() < end; );
};
let was: typeof requestAnimationFrame;
beforeEach(() => {
  if (typeof requestAnimationFrame === "undefined") return;
  was = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (run) => {
    if (when === "before") later(stall, 0);
    return was.call(globalThis, (t) => {
      run(t);
      if (when === "after") stall();
    });
  };
});
afterEach(() => {
  if (was) globalThis.requestAnimationFrame = was;
});
