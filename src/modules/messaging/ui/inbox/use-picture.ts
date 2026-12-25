"use client";

// One picture on the screen (row ZL-7): asked for when it comes into view; its bytes live as long as it is shown.
import { useCallback, useEffect, useState, type RefObject } from "react";

import { usePhotoDoors, type PhotoProblem } from "./photo-doors";

export type Picture = {
  state: "waiting" | "shown" | PhotoProblem;
  url?: string | undefined;
  retry: () => void;
  /** The browser could not draw the bytes. */
  unreadable: () => void;
};

const WAITING = { state: "waiting" as const, url: undefined };

/** Mounted once per picture: its `key` is the message. */
export function usePicture(entryId: string, size: "small" | "large", wanted = true): Picture {
  const doors = usePhotoDoors();
  const [now, setNow] = useState<Pick<Picture, "state" | "url">>(WAITING);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let left = false;
    let url: string | undefined;
    void doors.picture(entryId, size).then((end) => {
      if (left) return;
      if (end.ok) {
        url = URL.createObjectURL(end.body);
        setNow({ state: "shown", url });
      } else if (end.why !== "shut") setNow({ state: end.why, url: undefined });
    });
    return () => {
      left = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [doors, entryId, size, wanted, tries]);
  const retry = useCallback(() => {
    setNow(WAITING);
    setTries((n) => n + 1);
  }, []);
  const unreadable = useCallback(() => setNow({ state: "bad", url: undefined }), []);
  return { ...now, retry, unreadable };
}

/** Whether an element came near the part of the page the person sees; it stays so. */
export function useCameNear(of: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const element = of.current;
    if (near || !element) return;
    const watch = new IntersectionObserver(
      (seen) => {
        if (seen.some((one) => one.isIntersecting)) setNear(true);
      },
      { rootMargin: "200px" },
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [of, near]);
  return near;
}
