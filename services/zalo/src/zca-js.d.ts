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
  interface Listener {
    on(event: "connected", callback: () => void): void;
    on(event: "closed", callback: (code: number) => void): void;
    on(event: "error", callback: (error: unknown) => void): void;
    on(
      event: "message",
      callback: (message: { type: ThreadType; data: { ts: string } }) => void,
    ): void;
    start(options: { retryOnClose: false }): void;
    stop(): void;
  }
  interface Session {
    listener: Listener;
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
