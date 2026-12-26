// @vitest-environment jsdom
// Row ZL-7: one picture on the screen: asked for when it comes into view, and its bytes given back when it leaves.
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AddsNotHeard, PhotoDoorsContext, type PhotoDoors, type PictureEnd } from "./photo-doors";
import { usePicture } from "./use-picture";

let held: Set<string>;
let made = 0;
const picture = vi.fn<PhotoDoors["picture"]>();
const doors: PhotoDoors = { picture, add: vi.fn(), notHeard: new AddsNotHeard() };
beforeEach(() => {
  held = new Set();
  picture.mockReset().mockResolvedValue({ ok: true, body: new Blob(["x"]) });
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
    const url = `blob:${(made += 1)}`;
    held.add(url);
    return url;
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation((url) => void held.delete(url));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const wrapper = ({ children }: { children: ReactNode }) => (
  <PhotoDoorsContext value={doors}>{children}</PhotoDoorsContext>
);
const show = async (wanted = true) => {
  const hook = renderHook((now: boolean) => usePicture("e1", "small", now), {
    wrapper,
    initialProps: wanted,
  });
  await act(async () => {});
  return hook;
};

it("is not asked for before it is wanted, then once", async () => {
  const { result, rerender } = await show(false);
  expect(picture).not.toHaveBeenCalled();
  expect(result.current.state).toBe("waiting");
  rerender(true);
  await act(async () => {});
  rerender(true);
  expect(picture).toHaveBeenCalledExactlyOnceWith("e1", "small");
  expect(result.current).toMatchObject({ state: "shown", url: [...held][0] });
});
it("gives its bytes back when it leaves, also when the answer comes after", async () => {
  const { unmount } = await show();
  expect(held.size).toBe(1);
  unmount();
  expect(held.size).toBe(0);
  let answer!: (end: PictureEnd) => void;
  picture.mockReturnValue(new Promise((done) => (answer = done)));
  const late = await show();
  late.unmount();
  await act(async () => answer({ ok: true, body: new Blob(["x"]) }));
  expect(held.size).toBe(0);
});
describe("another picture in the same place", () => {
  /** Every picture is answered by hand, in any order. */
  const walk = () => {
    const ends: { of: string; end: (got: PictureEnd) => Promise<void> }[] = [];
    picture.mockImplementation(
      (of) =>
        new Promise((done) => ends.push({ of, end: (got) => act(async () => void done(got)) })),
    );
    const { result, rerender } = renderHook((id: string) => usePicture(id, "large"), {
      wrapper,
      initialProps: "e1",
    });
    return { result, to: (id: string) => rerender(id), ends };
  };
  const bytes = (): PictureEnd => ({ ok: true, body: new Blob(["x"]) });
  it("the one before comes late: it is not shown as this one, and nothing of it is kept", async () => {
    const { result, to, ends } = walk();
    to("e2");
    await ends[0]!.end(bytes());
    expect(result.current.state, "the late one stands under another name").toBe("waiting");
    expect(held.size, "the bytes of the late one are kept").toBe(0);
    await ends[1]!.end({ ok: false, why: "failed" });
    expect(result.current.state).toBe("failed");
  });
  it("there and back before the next one came: it waits again, for its bytes were given back", async () => {
    const { result, to, ends } = walk();
    await ends[0]!.end(bytes());
    expect(result.current.state).toBe("shown");
    to("e2");
    expect(held.size, "the bytes of the one before are kept").toBe(0);
    to("e1");
    expect(result.current, "an address that was given back is shown").toMatchObject({
      state: "waiting",
      url: undefined,
    });
    await ends[2]!.end(bytes());
    expect(result.current).toMatchObject({ state: "shown", url: [...held][0] });
  });
});
it.each(["gone", "failed", "bad", "too-large"] as const)("says that it is %s", async (why) => {
  picture.mockResolvedValue({ ok: false, why });
  expect((await show()).result.current).toMatchObject({ state: why, url: undefined });
});
it("tried again, it waits and then shows", async () => {
  picture.mockResolvedValueOnce({ ok: false, why: "failed" });
  const { result } = await show();
  act(() => result.current.retry());
  expect(result.current.state).toBe("waiting");
  await act(async () => {});
  expect(result.current.state).toBe("shown");
});
it("bytes the browser cannot draw are no picture", async () => {
  const { result } = await show();
  act(() => result.current.unreadable());
  expect(result.current.state).toBe("bad");
});
it("shut out: it says nothing of the picture; the screen says what happened", async () => {
  picture.mockResolvedValue({ ok: false, why: "shut" });
  expect((await show()).result.current.state).toBe("waiting");
});
