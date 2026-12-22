"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { setStandingBanner } from "@/components/templates/screen-banner";
import { LABELS } from "@/generated/labels";

import { readChannel } from "./channel-api";
import { CHANNEL_COPY, noticeOf } from "./copy";

const POLL_MS = 60_000;

/**
 * Tells a company admin, above every screen, that the brokerage's channel needs them (row ZL-1): its session has ended, or
 * it has been lost for ten minutes. Its own page (`href`) says so itself and holds the button that puts it right, so nothing
 * is said there. Mounted only for who may see the channel; it draws nothing itself.
 */
export function ChannelNotice({ href }: { href: string }) {
  const there = usePathname() === href;
  useEffect(() => {
    if (there) return;
    let gone = false;
    const look = async () => {
      try {
        const view = await readChannel();
        if (gone) return;
        const notice = noticeOf(view, LABELS.MessagingChannel.pref, new Date());
        setStandingBanner(
          notice && {
            ...notice,
            action: {
              label:
                view.notice === "expired" ? CHANNEL_COPY.rescan : LABELS.ViewMessagingChannel.pref,
              href,
            },
          },
        );
      } catch {
        // What was said stays: the next round asks again, and the App Shell says when the device is offline.
      }
    };
    const onFocus = () => void look();
    void look();
    const timer = setInterval(onFocus, POLL_MS);
    window.addEventListener("focus", onFocus);
    return () => {
      gone = true;
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      setStandingBanner(null);
    };
  }, [href, there]);
  return null;
}
