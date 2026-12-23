"use client";

import { QrCodeIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

import { CornerClose } from "./corner-close";

export type CodeDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** What to do on the phone. */
  steps: string;
  imageAlt: string;
  /** Waiting for the code, the code itself, or a code that can no longer be scanned. */
  picture: "waiting" | "ready" | "over";
  /** The code as a base64 PNG, shown only while `picture` is `ready`. */
  image?: string | undefined;
  /** Where the scan stands. A screen reader hears it each time it changes. */
  line: string;
  /** Shown in place of `line` when the text changes every second, which nobody wants read aloud. */
  ticking?: string | undefined;
  action?: { label: string; onClick: () => void } | undefined;
};

/**
 * A code to scan with a phone, in a dialog (row ZL-1): what to do, the code, where the scan stands and the one next
 * step. It keeps no state and asks nothing itself; the screen that opens it passes each step and its own sentences.
 */
export function CodeDialog({
  open,
  onClose,
  title,
  steps,
  imageAlt,
  picture,
  image,
  line,
  ticking,
  action,
}: CodeDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent showCloseButton={false} data-slot="code-dialog">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{steps}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-3">
          {picture === "ready" && image ? (
            // White in both themes: a phone reads dark squares on a light ground.
            <div className="flex size-52 items-center justify-center rounded-lg border border-border bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- a code that lives 100 seconds, already in the page */}
              <img src={`data:image/png;base64,${image}`} alt={imageAlt} className="size-full" />
            </div>
          ) : (
            <div className="flex size-52 items-center justify-center rounded-lg border border-border text-muted-foreground">
              {picture === "waiting" ? (
                <Spinner aria-hidden="true" />
              ) : (
                <QrCodeIcon aria-hidden="true" className="size-24 opacity-20" />
              )}
            </div>
          )}
          <p role="status" className={ticking ? "sr-only" : "text-center text-sm"}>
            {line}
          </p>
          {ticking ? (
            <p aria-hidden="true" className="text-center text-sm tabular-nums">
              {ticking}
            </p>
          ) : null}
          {action ? (
            <Button size="sm" onClick={action.onClick}>
              {action.label}
            </Button>
          ) : null}
        </div>
        <CornerClose of="dialog" />
      </DialogContent>
    </Dialog>
  );
}
