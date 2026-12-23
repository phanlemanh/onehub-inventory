// The doors of a company admin on the brokerage's channel (row ZL-1): its state, a code to scan, the watching of that code,
// and the disconnection. Each opens the shared action door before it reads the body; the row rules ask again.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import type { ChannelView, CodeView } from "./channel";
import { askCode, disconnectChannel, readChannel, watchCode } from "./channel-store";
import { errorCode } from "./service-http";

export interface ChannelDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

type Handler = (req: Request) => Promise<Response>;
export type ChannelHandlers = Record<"read" | "code" | "watch" | "disconnect", Handler>;

const STATUS = {
  unauthenticated: 401,
  forbidden: 403,
  "bad-request": 400,
  "not-found": 404,
  conflict: 409,
  "server-error": 500,
} as const;
const error = (code: keyof typeof STATUS) =>
  Response.json({ error: code }, { status: STATUS[code] });

const NoBody = z.unknown();
const CodeBody = z.object({ fresh: z.boolean() });
const WatchBody = z.object({ attemptId: z.uuid() });

export function createChannelHandlers(deps: ChannelDeps): ChannelHandlers {
  const handler =
    <Body>(
      action: ActionName,
      body: z.ZodType<Body>,
      run: (
        client: DbClient,
        who: OpenedDoor["ctx"],
        body: Body,
      ) => Promise<ChannelView | CodeView | "conflict" | "not-found">,
    ): Handler =>
    async (req) => {
      try {
        const door = await deps.door(req, action);
        if (typeof door === "string") return error(door);
        const parsed = body.safeParse(await req.json().catch(() => undefined));
        if (!parsed.success) return error("bad-request");
        const result = await deps.withCompany(door.pool, door.ctx, (client) =>
          run(client, door.ctx, parsed.data),
        );
        if (typeof result === "string") return error(result);
        return Response.json(result, { headers: { "cache-control": "no-store" } });
      } catch (err) {
        console.error("[messaging] channel call failed:", errorCode(err));
        return error("server-error");
      }
    };
  return {
    read: handler("viewMessagingChannel", NoBody, (client) => readChannel(client)),
    code: handler("connectMessagingChannel", CodeBody, (client, who, { fresh }) =>
      askCode(client, who, fresh),
    ),
    watch: handler("connectMessagingChannel", WatchBody, (client, _who, { attemptId }) =>
      watchCode(client, attemptId),
    ),
    disconnect: handler("disconnectMessagingChannel", NoBody, (client, who) =>
      disconnectChannel(client, who.userId),
    ),
  };
}
