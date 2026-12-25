// The one call this service makes to the product: its report goes out, its work comes back in the answer.
import {
  TIMES,
  type ServiceAnswer,
  type ServiceRequest,
  type TaskKind,
} from "../../../src/modules/messaging/service-protocol.ts";

/** The product did not accept the service's key. */
export class DoorRefused extends Error {}

/** The product answered, and not with work. */
export class ProductFault extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`the product answered ${status}`);
    this.status = status;
  }
}

export type Exchange = (request: ServiceRequest) => Promise<ServiceAnswer>;

type Fields = Record<string, unknown>;
const isText = (value: unknown) => typeof value === "string" && value !== "";
const isCount = (value: unknown) => Number.isSafeInteger(value);

const everyItem = (list: unknown, right: (item: unknown) => boolean) =>
  Array.isArray(list) && list.every(right);
const every = (list: unknown, right: (item: Fields) => boolean) =>
  everyItem(list, (item) => right((item ?? {}) as Fields));
const orAbsent = (value: unknown, right: (value: unknown) => boolean) =>
  value === undefined || right(value);

/** What each kind of task needs before it may be begun. */
const NEEDS: Record<TaskKind, (task: Fields) => boolean> = {
  "send-text": (t) => isText(t.to) && isText(t.text),
  "find-user": (t) => isText(t.phone) && typeof t.card === "boolean",
  "read-profile": (t) => isText(t.user),
  "ask-friend": (t) => isText(t.to) && typeof t.greeting === "string",
};
const isTask = (t: Fields) =>
  isText(t.taskId) &&
  isText(t.channelId) &&
  isCount(t.generation) &&
  isText(t.account) &&
  Object.hasOwn(NEEDS, String(t.kind)) &&
  NEEDS[t.kind as TaskKind](t);

function isAnswer(value: unknown): value is ServiceAnswer {
  const answer = (value ?? {}) as { [K in keyof ServiceAnswer]?: unknown };
  return (
    every(
      answer.channels,
      (c) =>
        isText(c.channelId) &&
        isText(c.companyId) &&
        isCount(c.generation) &&
        (c.want === "open" || c.want === "closed"),
    ) &&
    every(
      answer.attempts,
      (a) => isText(a.attemptId) && isText(a.channelId) && isText(a.companyId),
    ) &&
    every(answer.accepted, (a) => isText(a.attemptId) && isCount(a.generation)) &&
    orAbsent(answer.accepts, (version) => version === "tasks-1") &&
    orAbsent(answer.offers, (list) => every(list, isTask)) &&
    orAbsent(answer.granted, (list) => every(list, (g) => isText(g.taskId) && isCount(g.forMs))) &&
    orAbsent(answer.settled, (list) => everyItem(list, isText)) &&
    orAbsent(answer.received, (list) => everyItem(list, isText)) &&
    orAbsent(answer.busy, (busy) => busy === true)
  );
}

export function createProductClient(config: {
  productUrl: string;
  serviceKey: string;
  bypassSecret?: string;
}): Exchange {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    authorization: `Bearer ${config.serviceKey}`,
  };
  if (config.bypassSecret) headers["x-vercel-protection-bypass"] = config.bypassSecret;
  return async (request) => {
    const response = await fetch(new URL("/api/v1/messaging/service", config.productUrl), {
      method: "POST",
      headers,
      body: JSON.stringify(request),
      redirect: "error", // the key goes to the product's own address and nowhere else
      signal: AbortSignal.timeout(TIMES.callTimeoutMs),
    });
    if (response.status === 401 || response.status === 403) throw new DoorRefused("refused");
    if (!response.ok) throw new ProductFault(response.status);
    const answer: unknown = await response.json();
    if (!isAnswer(answer)) throw new Error("the product's answer has another shape");
    return answer;
  };
}
