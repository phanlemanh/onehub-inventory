// @vitest-environment jsdom
// Row ZL-7 (AC-8): what the box that erases a person learns of their photos from the inbox's door, whatever the door answers.
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useReadSentPhotos } from "@/modules/contacts/ui";

import { TAB_OWNER } from "../../tab-owner";
import { InboxDrafts } from "../inbox/drafts";
import { PhotosBeforeErase } from "./erase-photos";

const LIST = { internal: 1, kept: [{ photoId: "p", unitCode: "S1", href: "/x", thumb: "/y" }] };

async function reads(answer: () => Promise<Response>) {
  const send = vi.fn((..._sent: Parameters<typeof fetch>) => answer());
  vi.stubGlobal("fetch", send);
  const { result } = renderHook(() => useReadSentPhotos(), {
    wrapper: ({ children }) => (
      <InboxDrafts owner="tl@san">
        <PhotosBeforeErase>{children}</PhotosBeforeErase>
      </InboxDrafts>
    ),
  });
  return { got: await result.current!("c-1"), send };
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the photos the box is lent", () => {
  it("are read of this contact, for whom the tab was drawn", async () => {
    const { got, send } = await reads(async () => Response.json(LIST));
    expect(got).toEqual(LIST);
    expect(send).toHaveBeenCalledOnce();
    const [path, sent] = send.mock.calls[0]!;
    expect(path).toBe("/api/v1/messaging/contacts/c-1/photos");
    expect(new Headers(sent?.headers).get(TAB_OWNER)).toBe("tl@san");
    expect(sent?.cache).toBe("no-store");
  });

  it.each<[string, () => Promise<Response>]>([
    ["may not", async () => Response.json({}, { status: 403 })],
    ["no such contact", async () => Response.json({}, { status: 404 })],
    ["the session of somebody else", async () => Response.json({}, { status: 409 })],
    ["the server broke", async () => Response.json({}, { status: 500 })],
    ["the page of a proxy", async () => new Response("<html>")],
    ["an answer that is no list", async () => Response.json({})],
    ["no connection", () => Promise.reject(new TypeError("offline"))],
  ])("%s: not read, never «none»", async (_why, answer) => {
    expect((await reads(answer)).got).toBeNull();
  });
  it("signed out: said as such, so that the box can say what to do", async () => {
    expect((await reads(async () => Response.json({}, { status: 401 }))).got).toBe("expired");
  });
});
