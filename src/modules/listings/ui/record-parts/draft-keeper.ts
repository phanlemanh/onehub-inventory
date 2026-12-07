"use client";
// Who keeps the new unit (roadmap row 12, AC-6): a list agent keeps it themselves and reads their own name; a session
// the permission table gives company scope of createListing (a team lead) chooses one of the company's list agents,
// read from the import's list (GET /api/v1/imports/list-agents: its scope is createListing's, add-listing.ts).
import { useEffect, useState } from "react";

import { allowedScope } from "@/modules/identity";
import { useSessionRoles } from "@/modules/identity/ui";

export interface Keeper {
  userId: string;
  name: string;
}

export interface KeeperChoice {
  /** The session chooses for others: the picker shows. */
  forOthers: boolean;
  /** The list agents to choose from (for others). */
  agents: readonly Keeper[];
  /** The list could not be read. */
  failed: boolean;
  retry: () => void;
  /** The session's own name, when it keeps the unit and the name could be read. */
  selfName: string | null;
}

const isKeeper = (v: unknown): v is Keeper =>
  typeof v === "object" &&
  v !== null &&
  typeof (v as Keeper).userId === "string" &&
  typeof (v as Keeper).name === "string";

/** The list agents the session may choose, or null when they could not be read. */
async function readAgents(signal: AbortSignal): Promise<readonly Keeper[] | null> {
  try {
    const response = await fetch("/api/v1/imports/list-agents", { signal });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    return Array.isArray(body) && body.every(isKeeper) ? body : null;
  } catch {
    return null;
  }
}

/** The session's own name (GET /api/v1/auth/session), or null. */
async function readSelfName(signal: AbortSignal): Promise<string | null> {
  try {
    const response = await fetch("/api/v1/auth/session", { signal });
    if (!response.ok) return null;
    const body = (await response.json()) as { user?: { name?: unknown } } | null;
    const name = body?.user?.name;
    return typeof name === "string" && name.trim() !== "" ? name : null;
  } catch {
    return null;
  }
}

/** Whether the session adds for others, so it must choose who keeps the unit before saving (AC-6). */
export function useKeeperRequired(): boolean {
  return allowedScope(useSessionRoles(), "createListing") === "company";
}

export function useKeeperChoice(): KeeperChoice {
  const forOthers = useKeeperRequired();
  const [attempt, setAttempt] = useState(0);
  const [agents, setAgents] = useState<{ attempt: number; list: readonly Keeper[] | null } | null>(
    null,
  );
  const [selfName, setSelfName] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    if (forOthers)
      void readAgents(controller.signal).then((list) => {
        if (!controller.signal.aborted) setAgents({ attempt, list });
      });
    else
      void readSelfName(controller.signal).then((name) => {
        if (!controller.signal.aborted) setSelfName(name);
      });
    return () => controller.abort();
  }, [forOthers, attempt]);
  const answered = agents !== null && agents.attempt === attempt;
  return {
    forOthers,
    agents: answered ? (agents.list ?? []) : [],
    failed: answered && agents.list === null,
    retry: () => setAttempt((n) => n + 1),
    selfName,
  };
}
