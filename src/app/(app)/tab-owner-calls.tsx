"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

import { OneWayDialog } from "@/components/candidate/one-way-dialog";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { drawTabFor, isTabOver, markWrites, onTabOver } from "@/modules/identity";

/**
 * Every write of the page says for whom this frame was drawn, and once the server refused one because the browser is now
 * somebody else's, one box says so (record trang-cu-khong-ghi-nham). Nothing closes it but the reload: whatever stands behind
 * it was drawn for the person or the company before. The mark changes with the frame, in the same commit as the screen.
 */
export function TabOwnerCalls({ owner }: { owner: string }) {
  useLayoutEffect(() => {
    drawTabFor(owner);
    markWrites();
  }, [owner]);
  const over = useSyncExternalStore(onTabOver, isTabOver, () => false);
  return (
    <OneWayDialog
      open={over}
      title={FRAME_COPY.tabOver.title}
      why={FRAME_COPY.tabOver.why}
      button={FRAME_COPY.tabOver.reload}
      onPress={() => window.location.reload()}
      slot="tab-over"
    />
  );
}
