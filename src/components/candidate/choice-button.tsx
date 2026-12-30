"use client";

import type { ComponentProps } from "react";

import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** The place of the ✓ is as wide as the button draws an icon at its size. */
const PLACE: Partial<Record<string, string>> = { xs: "size-3", sm: "size-3.5" };

/**
 * One answer of a «choose one» group, the same on every screen (row NQ-C, AC-1; design/decisions.yaml,
 * one-answer-one-look): the chosen answer has a soft fill and a ✓, so it is told from the others without its colour and
 * never looks like the button that saves. The look only: the group's keys, its role, `aria-pressed` or `aria-checked`,
 * and whether a second press takes the answer back stay with the caller.
 *
 * `wraps` is for a group whose answers stand in a row that wraps, each as wide as its words: the place of the ✓ is kept
 * free in every answer, so choosing one moves none of them. In a grid or a column the group gives the width.
 */
export function ChoiceButton({
  chosen,
  wraps = false,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant"> & { chosen: boolean; wraps?: boolean }) {
  return (
    <Button type="button" {...props} variant={chosen ? "secondary" : "outline"}>
      {chosen ? <CheckIcon aria-hidden data-icon="inline-start" /> : null}
      {!chosen && wraps ? (
        <span
          aria-hidden
          data-slot="choice-place"
          data-icon="inline-start"
          className={`${PLACE[props.size ?? ""] ?? "size-4"} shrink-0`}
        />
      ) : null}
      {children}
    </Button>
  );
}
