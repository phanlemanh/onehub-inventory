"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { FRAME_COPY } from "./frame-copy";

/** A screen-wide problem shown as a banner above the screen (design/behaviors.md, notification channel). */
export interface ScreenBannerState {
  /** `offline` leaves by itself when the network returns; anything else stays until it is resolved. */
  kind?: "offline" | "save-failed" | "other";
  title: string;
  detail: string;
  retry?: () => void;
  /** Brings back what was not saved (row hop-hoi-mot-cach-tra-loi). */
  press?: { label: string; onPress: () => void };
  /** Where the person can put it right. */
  action?: { label: string; href: string };
}

let current: ScreenBannerState | null = null;
/** Stays for as long as its cause does, and gives way to any other banner. */
let standing: ScreenBannerState | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

export function showScreenBanner(state: ScreenBannerState): void {
  current = state;
  emit();
}

export function clearScreenBanner(): void {
  current = null;
  emit();
}

export function setStandingBanner(state: ScreenBannerState | null): void {
  standing = state;
  emit();
}

export function getScreenBanner(): ScreenBannerState | null {
  return current ?? standing;
}

/** Hears every change of the banner. */
export function onScreenBanner(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useScreenBanner(): ScreenBannerState | null {
  return useSyncExternalStore(onScreenBanner, getScreenBanner, () => null);
}

/**
 * Runs a save. When it fails because the device is offline, the banner says it was not saved and offers a retry;
 * the form is left alone, so what the person typed stays. Any other failure is the caller's to report. Saved, it takes
 * down what a failed save of this kind put up, and no other banner.
 */
export async function saveWithBanner(save: () => Promise<void>): Promise<boolean> {
  try {
    await save();
    if (current?.kind === "save-failed") clearScreenBanner();
    return true;
  } catch (error) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      showScreenBanner({
        kind: "save-failed",
        ...FRAME_COPY.saveFailedOffline,
        retry: () => void saveWithBanner(save),
      });
      return false;
    }
    throw error;
  }
}

/**
 * Shows the offline banner while the device has no network and clears it when the network returns. A save that
 * failed offline keeps its banner after the network returns: the change is still not saved until «Thử lại».
 */
export function ConnectionWatcher() {
  useEffect(() => {
    const offline = () => {
      if (current?.kind !== "save-failed")
        showScreenBanner({ kind: "offline", ...FRAME_COPY.offline });
    };
    const online = () => {
      if (current?.kind === "offline") clearScreenBanner();
    };
    if (navigator.onLine === false) offline();
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);
  return null;
}

/**
 * A banner that brings back what was not saved stays in sight as the page scrolls, under the top bar: it is the only way
 * back, and the person may be far down a list. What the keyboard reaches is scrolled clear of it. Any other banner stands
 * at the head of the screen, as before.
 */
export function ScreenBanner() {
  const banner = useScreenBanner();
  const place = useRef<HTMLDivElement>(null);
  const stays = !!banner?.press;
  useEffect(() => {
    if (!stays) return;
    const root = document.documentElement;
    const clear = () => {
      const bar = place.current!;
      root.style.scrollPaddingTop = `${(parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight}px`;
    };
    clear();
    window.addEventListener("resize", clear);
    return () => {
      window.removeEventListener("resize", clear);
      root.style.scrollPaddingTop = "";
    };
  }, [stays]);
  if (!banner) return null;
  const shown = (
    <div
      role="alert"
      data-slot="screen-banner"
      className="flex flex-wrap items-center justify-between gap-4 border-b border-warning/25 bg-warning/10 px-4 py-3 text-sm"
    >
      <p>
        <span className="font-semibold">{banner.title}.</span> {banner.detail}
      </p>
      {banner.retry ? (
        <Button size="sm" variant="outline" onClick={banner.retry}>
          {FRAME_COPY.retry}
        </Button>
      ) : null}
      {banner.press ? (
        <Button size="sm" variant="outline" onClick={banner.press.onPress}>
          {banner.press.label}
        </Button>
      ) : null}
      {banner.action ? (
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<Link href={banner.action.href} />}
        >
          {banner.action.label}
        </Button>
      ) : null}
    </div>
  );
  // Its own ground: the banner's colour lets through what scrolls under it.
  return (
    <div ref={place} className={cn(stays && "sticky top-12 z-10 bg-background")}>
      {shown}
    </div>
  );
}
