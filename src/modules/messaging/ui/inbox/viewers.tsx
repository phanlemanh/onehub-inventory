"use client";

// Who else has the conversation open (row ZL-3, AC-8), so that two people do not answer the same owner. Being here is told while
// the page is seen; the database forgets whoever stops telling.
import { UsersIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { alsoHereSentence } from "./assign-copy";
import { ask } from "./inbox-api";
import { Notice } from "./notice";

const BEAT_MS = 10_000;

/** Tells it now and every ten seconds, until the function it returns is called. */
function beHere(conversationId: string, onOthers: (names: string[]) => void): () => void {
  const path = `/conversations/${conversationId}/here`;
  let here = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const beat = async () => {
    const answer = await ask<{ others: string[] }>(path, "POST", {});
    if (!here) return;
    onOthers(answer.ok ? answer.body.others : []);
    timer = setTimeout(() => void beat(), BEAT_MS);
  };
  void beat();
  return () => {
    here = false;
    clearTimeout(timer);
    void ask(path, "POST", { leaving: true }, true);
  };
}

function useOthersHere(conversationId: string): string[] {
  const [others, setOthers] = useState<string[]>([]);
  useEffect(() => {
    let leave: (() => void) | null = null;
    const gone = () => {
      leave?.();
      leave = null;
      setOthers([]);
    };
    const seen = () => {
      if (document.visibilityState === "hidden") gone();
      else leave ??= beHere(conversationId, setOthers);
    };
    document.addEventListener("visibilitychange", seen);
    window.addEventListener("pagehide", gone);
    // A page kept by the browser and shown again.
    window.addEventListener("pageshow", seen);
    seen();
    return () => {
      document.removeEventListener("visibilitychange", seen);
      window.removeEventListener("pagehide", gone);
      window.removeEventListener("pageshow", seen);
      leave?.();
    };
  }, [conversationId]);
  return others;
}

export function AlsoHere({ conversationId }: { conversationId: string }) {
  return <Line key={conversationId} conversationId={conversationId} />;
}

function Line({ conversationId }: { conversationId: string }) {
  const others = useOthersHere(conversationId);
  return others.length === 0 ? null : <Notice icon={UsersIcon}>{alsoHereSentence(others)}</Notice>;
}
