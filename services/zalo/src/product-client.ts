// The one call this service makes to the product: its report goes out, its work comes back in the answer.
import {
  TIMES,
  type ServiceAnswer,
  type ServiceRequest,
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

function isAnswer(value: unknown): value is ServiceAnswer {
  const answer = (value ?? {}) as { [K in keyof ServiceAnswer]?: unknown };
  const every = (list: unknown, right: (item: Fields) => boolean) =>
    Array.isArray(list) && list.every((item) => right((item ?? {}) as Fields));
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
    every(answer.accepted, (a) => isText(a.attemptId) && isCount(a.generation))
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
