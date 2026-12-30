// The only part of zca-js this service may use, written by hand: a call to anything else does not compile, and the
// repository type-checks without the library installed.
declare module "zca-js" {
  export enum LoginQRCallbackEventType {
    QRCodeGenerated = 0,
    QRCodeExpired = 1,
    QRCodeScanned = 2,
    QRCodeDeclined = 3,
    GotLoginInfo = 4,
  }
  export enum ThreadType {
    User = 0,
    Group = 1,
  }
  type Actions = { abort(): unknown };
  export type LoginQRCallbackEvent =
    | { type: LoginQRCallbackEventType.QRCodeGenerated; data: { image: string }; actions: Actions }
    | { type: LoginQRCallbackEventType.QRCodeExpired; data: null; actions: Actions }
    | {
        type: LoginQRCallbackEventType.QRCodeScanned;
        data: { display_name: string };
        actions: Actions;
      }
    | { type: LoginQRCallbackEventType.QRCodeDeclined; data: unknown; actions: Actions }
    | {
        type: LoginQRCallbackEventType.GotLoginInfo;
        data: { cookie: unknown; imei: string; userAgent: string };
        actions: null;
      };
  /** Read from what Zalo sent, so nothing in it is sure to be there. */
  export type PersonalOrGroupMessage = {
    type: ThreadType;
    isSelf: boolean;
    data: {
      msgId?: unknown;
      uidFrom?: unknown;
      msgType?: unknown;
      content?: unknown;
      ts?: unknown;
    };
  };
  interface Listener {
    on(event: "connected", callback: () => void): void;
    on(event: "closed", callback: (code: number) => void): void;
    on(event: "error", callback: (error: unknown) => void): void;
    on(event: "cipher_key", callback: () => void): void;
    on(event: "message", callback: (message: PersonalOrGroupMessage) => void): void;
    on(event: "old_messages", callback: (messages: PersonalOrGroupMessage[]) => void): void;
    requestOldMessages(type: ThreadType.User): void;
    start(options: { retryOnClose: false }): void;
    stop(): void;
  }
  interface Session {
    listener: Listener;
    getOwnId(): string;
    sendMessage(
      text: string,
      to: string,
      type: ThreadType.User,
    ): Promise<{ message?: { msgId?: unknown } | null } | undefined>;
    findUser(
      phone: string,
    ): Promise<{ uid?: unknown; display_name?: unknown; avatar?: unknown } | null | undefined>;
    getUserInfo(
      user: string,
    ): Promise<{ changed_profiles?: Record<string, { phoneNumber?: unknown }> } | null | undefined>;
    /** The words first, then the person. */
    sendFriendRequest(greeting: string, to: string): Promise<unknown>;
    getFriendRequestStatus(
      user: string,
    ): Promise<
      { is_friend?: unknown; is_requested?: unknown; is_requesting?: unknown } | null | undefined
    >;
  }
  export class Zalo {
    constructor(options: {
      logging: false;
      checkUpdate: false;
      selfListen: false;
      polyfill: typeof fetch;
    });
    loginQR(options: object, callback: (event: LoginQRCallbackEvent) => void): Promise<Session>;
    login(key: { cookie: unknown; imei: string; userAgent: string }): Promise<Session>;
  }
}
