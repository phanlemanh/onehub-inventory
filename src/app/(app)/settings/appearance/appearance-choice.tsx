"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { SETTINGS_COPY } from "../copy";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";

const COPY = FRAME_COPY.theme;

const CHOICES = [
  { value: "light", label: COPY.light, Icon: SunIcon },
  { value: "dark", label: COPY.dark, Icon: MoonIcon },
  { value: "system", label: COPY.system, Icon: MonitorIcon },
] as const;

const noSubscribe = () => () => {};

/**
 * The look of the app as a settings row (row IA-1): the same three choices as the account menu — light, dark, or
 * following the device — kept on this device. The chosen one is known only in the browser, so the server paints none.
 */
export function AppearanceChoice() {
  const { theme, setTheme } = useTheme();
  const inBrowser = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const chosen = inBrowser ? (theme ?? "system") : null;
  return (
    <Item variant="outline" data-slot="appearance-row">
      {/* A floor for the words: on a narrow phone the three choices go under them instead of cutting them. */}
      <div className="flex min-w-60 flex-1">
        <ItemContent>
          <ItemTitle>{COPY.row}</ItemTitle>
          <ItemDescription>{SETTINGS_COPY.appearanceHint}</ItemDescription>
        </ItemContent>
      </div>
      {/* The control at the end of a settings row: the same place as a framed list's row control (danh-sach-khung). */}
      <ItemActions data-part="control">
        <ButtonGroup role="radiogroup" aria-label={COPY.row} data-slot="appearance-choice">
          {CHOICES.map(({ value, label, Icon }) => (
            <Button
              key={value}
              type="button"
              role="radio"
              aria-checked={chosen === value}
              variant={chosen === value ? "secondary" : "outline"}
              size="sm"
              onClick={() => setTheme(value)}
            >
              <Icon aria-hidden />
              {label}
            </Button>
          ))}
        </ButtonGroup>
      </ItemActions>
    </Item>
  );
}
