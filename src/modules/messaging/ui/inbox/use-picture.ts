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

type Now = Pick<Picture, "state" | "url">;
const WAITING: Now = { state: "waiting", url: undefined };

/** What was read is of one message: with another `entryId` it waits again, and never shows the picture before. */
export function usePicture(entryId: string, size: "small" | "large", wanted = true): Picture {
  const doors = usePhotoDoors();
  const [read, setRead] = useState<Now & { of: string }>({ ...WAITING, of: entryId });
  // Forgotten as soon as another one is asked for: its bytes are given back then, and it may be asked for again.
  if (read.of !== entryId) setRead({ ...WAITING, of: entryId });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let left = false;
    let url: string | undefined;
    void doors.picture(entryId, size).then((end) => {
      if (left) return;
      if (end.ok) {
        url = URL.createObjectURL(end.body);
        setRead({ state: "shown", url, of: entryId });
      } else if (end.why !== "shut") setRead({ state: end.why, url: undefined, of: entryId });
    });
    return () => {
      left = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [doors, entryId, size, wanted, tries]);
  const retry = useCallback(() => {
    setRead({ ...WAITING, of: entryId });
    setTries((n) => n + 1);
  }, [entryId]);
  const unreadable = useCallback(
    () => setRead({ state: "bad", url: undefined, of: entryId }),
    [entryId],
  );
  return { state: read.state, url: read.url, retry, unreadable };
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
