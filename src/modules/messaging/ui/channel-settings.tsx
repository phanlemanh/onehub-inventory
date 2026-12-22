"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CodeDialog } from "@/components/candidate/code-dialog";
import { SettingsGroup, SettingsRow, SettingsValue } from "@/components/candidate/settings-row";
import { useChange } from "@/components/candidate/use-change";
import { Badge } from "@/components/reui/badge";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { writeFailure, writeFetch } from "@/lib/write-failure";

import type { ChannelView, CodeView } from "../channel";
import { CHANNEL_API, readChannel } from "./channel-api";
import {
  CHANNEL_COPY as COPY,
  channelSentence,
  codeShown,
  connectedByLine,
  lastMessageLine,
  type CodeShown,
} from "./copy";

const POLL_MS = 30_000;
const WATCH_MS = 2_000;

const TONE = {
  new: "secondary",
  connected: "success-light",
  lost: "warning-light",
  expired: "destructive-light",
  disconnected: "secondary",
} as const satisfies Record<ChannelView["state"], string>;

async function post<T>(path: string, body: object = {}): Promise<T> {
  const answer = await writeFetch(`${CHANNEL_API}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await answer.json()) as T;
}

/** One press of «connect» or «new code»: what it has brought so far. */
type Scan = {
  askedAt: number;
  code: CodeView | null;
  /** When `code` came. */
  answeredAt: number;
  problem?: "refused" | "failed";
};

function shown(scan: Scan, now: Date): CodeShown {
  if (scan.problem === "refused") return { picture: "over", line: FRAME_COPY.refusedAction };
  if (scan.problem) return { picture: "over", line: COPY.code.failed, next: "retry" };
  // `now` moves once a second, so an answer can be a little newer than it.
  const answeredMs = Math.max(0, now.getTime() - scan.answeredAt);
  return codeShown(scan.code, now.getTime() - scan.askedAt, answeredMs);
}

/**
 * The settings page of the brokerage's messaging channel, for a company admin (row ZL-1, the owner's option A): the state and its one action, what is
 * known of the account, and the code to scan in a dialog. The page asks for the state every 30 seconds, and for the
 * scan every 2 seconds while the dialog is open: a scan nobody watches is given up by the server.
 */
export function ChannelSettings({
  initial,
  now: openedAt,
  name,
}: {
  initial: ChannelView;
  /** The server's time when it read `initial`, so that both sides write the same first sentence. */
  now: string;
  /** The name of the page, which names the group for a screen reader. */
  name: string;
}) {
  const [view, setView] = useState(initial);
  const [now, setNow] = useState(() => new Date(openedAt));
  const [scan, setScan] = useState<Scan | null>(null);
  /** The press the dialog is showing: an answer that belongs to an earlier one is dropped. */
  const press = useRef(0);
  const { run, dialog } = useChange();

  const refresh = useCallback(async () => {
    try {
      const next = await readChannel();
      setView(next);
      setNow(new Date());
    } catch {
      // The last state stays: the next round asks again, and the App Shell says when the device is offline.
    }
  }, []);

  const close = useCallback(() => {
    press.current += 1;
    setScan(null);
  }, []);

  /** Takes what a door said of the scan `of`, unless the dialog has moved on. */
  const take = useCallback(
    (of: number, code: CodeView) => {
      if (press.current !== of) return;
      if (code.step === "connected") {
        close();
        void refresh();
      } else setScan((scan) => scan && { ...scan, code, answeredAt: Date.now() });
    },
    [close, refresh],
  );

  const ask = async (fresh: boolean) => {
    const of = (press.current += 1);
    setNow(new Date());
    setScan({ askedAt: Date.now(), code: null, answeredAt: 0 });
    try {
      take(of, await post<CodeView>("/code", { fresh }));
    } catch (error) {
      if (press.current !== of) return;
      const why = writeFailure(error);
      if (why === "conflict") {
        // Someone else has connected it meanwhile: the page shows that.
        close();
        void refresh();
      } else setScan((s) => s && { ...s, problem: why === "refused" ? "refused" : "failed" });
    }
  };

  const open = scan !== null;
  useEffect(() => {
    if (open) return;
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [open, refresh]);

  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => setNow(new Date()), 1_000);
    return () => clearInterval(timer);
  }, [open]);

  const attemptId = scan?.code?.attemptId;
  useEffect(() => {
    if (!attemptId) return;
    const of = press.current;
    const timer = setInterval(() => {
      // One watch that fails changes nothing: the next one is two seconds away.
      post<CodeView>("/code/watch", { attemptId }).then(
        (code) => take(of, code),
        () => {},
      );
    }, WATCH_MS);
    return () => clearInterval(timer);
  }, [attemptId, take]);

  const disconnect = async () => {
    try {
      await run({
        verb: COPY.disconnect,
        what: COPY.off.what,
        keep: COPY.off.keep,
        done: COPY.off.done,
        reversible: false,
        apply: async () => {
          const next = await post<ChannelView>("/disconnect");
          setView(next);
          setNow(new Date());
        },
      });
    } catch (error) {
      const refused = writeFailure(error) === "refused";
      notifyResult({ message: refused ? FRAME_COPY.refusedAction : COPY.off.failed });
    }
  };

  const on = view.state === "connected" || view.state === "lost";
  const known = on || view.state === "expired";
  const code = scan && shown(scan, now);
  const next = code?.next;

  return (
    <div className="flex flex-col gap-4" data-slot="channel-settings" data-state={view.state}>
      <SettingsGroup label={name}>
        <SettingsRow
          row="state"
          title={
            <>
              {COPY.status} <Badge variant={TONE[view.state]}>{COPY.states[view.state]}</Badge>
            </>
          }
          description={channelSentence(view, now)}
        >
          {on ? (
            <Button variant="outline" size="sm" onClick={() => void disconnect()}>
              {COPY.disconnect}
            </Button>
          ) : (
            <Button size="sm" onClick={() => void ask(false)}>
              {view.state === "expired" ? COPY.rescan : COPY.connect}
            </Button>
          )}
        </SettingsRow>
        {known && view.accountName ? (
          <SettingsRow row="account" title={COPY.account}>
            <SettingsValue>{view.accountName}</SettingsValue>
          </SettingsRow>
        ) : null}
        {known ? (
          <SettingsRow row="connected-by" title={COPY.by}>
            <SettingsValue>{connectedByLine(view)}</SettingsValue>
          </SettingsRow>
        ) : null}
        {known ? (
          <SettingsRow
            row="last-message"
            title={COPY.lastMessage}
            description={COPY.lastMessageHint}
          >
            <SettingsValue>{lastMessageLine(view)}</SettingsValue>
          </SettingsRow>
        ) : null}
      </SettingsGroup>
      {known ? null : (
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
          {COPY.before.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <CodeDialog
        open={open}
        onClose={close}
        title={COPY.code.title}
        steps={COPY.code.steps}
        imageAlt={COPY.code.alt}
        picture={code?.picture ?? "waiting"}
        image={code?.image}
        line={code?.line ?? ""}
        ticking={code?.ticking}
        action={next && { label: COPY.code[next], onClick: () => void ask(true) }}
      />
      {dialog}
    </div>
  );
}
