"use client";
// The file chooser of the import screen's first step (row NT-P, CF1): before a file is chosen, a drop zone with a real
// «Chọn tệp» button; once a file is read, the zone gives way to one row naming the file with «Đổi tệp». The browser's
// own file control never shows (row VP13, AC-4): the input is kept for the button, the keyboard and screen readers.
import { FileSpreadsheetIcon, UploadIcon } from "lucide-react";
import { type DragEvent, type RefObject } from "react";

import { TruncatedText } from "@/components/candidate/truncated-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

import { IMPORT_COPY as C } from "./copy";
import { FILE_WORDS as W } from "./file-words";

/** The file chosen, as the file row names it. */
export type PickedFile = { name: string; size: number };

export function FilePick({
  inputRef,
  file,
  busy,
  read,
  onFile,
}: {
  /** The file input: the step's «Chọn tệp khác» and its focus after an error press it too. */
  inputRef: RefObject<HTMLInputElement | null>;
  /** The file chosen, kept by the wizard so the row is still there when the person comes back to this step. */
  file: PickedFile | null;
  /** The file chosen is being read. */
  busy: boolean;
  /** The file chosen was read and is open, even when no table is built from it yet: the zone gives way to the row. */
  read: boolean;
  onFile: (file: File) => void;
}) {
  const take = (f: File | undefined) => {
    if (f) onFile(f);
  };
  const drop = {
    onDragOver: (e: DragEvent) => e.preventDefault(),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      take(e.dataTransfer.files[0]);
    },
  };
  const open = () => inputRef.current?.click();
  const input = (
    <span className="sr-only">
      <Input
        ref={inputRef}
        type="file"
        accept=".xlsx,.csv"
        tabIndex={-1}
        // The name older tests and the step's «Tiếp» find the input by; the button carries «Chọn tệp».
        aria-label={C.drop}
        onChange={(e) => {
          const f = e.target.files?.[0];
          // Clear the choice so picking the same file again (fixed in Excel meanwhile) reads it again.
          e.target.value = "";
          take(f);
        }}
      />
    </span>
  );
  const chosen = file !== null && (busy || read) ? file : null;
  if (chosen) {
    return (
      <Item
        variant="outline"
        size="sm"
        data-slot="file-pick"
        data-state={busy ? "dang-doc" : "da-chon"}
        {...drop}
      >
        <ItemMedia variant="icon">
          <FileSpreadsheetIcon aria-hidden />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <TruncatedText text={chosen.name} hint="cut" />
          </ItemTitle>
          <ItemDescription>
            {busy ? C.reading : W.fileFacts(chosen.name, chosen.size)}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm" disabled={busy} onClick={open}>
            {W.change}
          </Button>
        </ItemActions>
        {input}
      </Item>
    );
  }
  return (
    <div
      data-slot="file-pick"
      data-state="chua-chon"
      className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center has-[input:focus]:ring-2 has-[input:focus]:ring-ring"
      {...drop}
    >
      <UploadIcon aria-hidden className="size-5 text-muted-foreground" />
      <span className="text-sm font-medium">{W.dropTitle}</span>
      <span className="text-sm text-muted-foreground">{C.limits}</span>
      {/* Outlined: the step's one solid button is «Tiếp» (CI-a, owner 2026-12-22). */}
      <Button variant="outline" size="sm" className="mt-1" onClick={open}>
        <UploadIcon aria-hidden />
        {W.choose}
      </Button>
      {input}
    </div>
  );
}
