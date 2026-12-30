// Checks, where the library is installed, that every name of src/zca-js.d.ts is really in it. The tests use a fake of the
// library, so this is what tells that a new version no longer fits. Run: node services/zalo/test/surface.ts
import { readFileSync } from "node:fs";

import { LoginQRCallbackEventType, ThreadType, Zalo } from "zca-js";

const zalo = new Zalo({ logging: false, checkUpdate: false, selfListen: false, polyfill: fetch });
const source = (file: string) => {
  const main = import.meta.resolve("zca-js");
  return readFileSync(new URL(file, main), "utf8");
};
const listen = source("apis/listen.js");
/** The library builds its session only after a login, so these are looked up in its source. */
const has = (name: string) => source("apis.js").includes(`this.${name} = ${name}Factory(`);
const checks: Record<string, boolean> = {
  loginQR: typeof zalo.loginQR === "function",
  login: typeof zalo.login === "function",
  "listener.on": /class Listener extends EventEmitter/.test(listen),
  "listener.start": /\n {4}start\(\{ retryOnClose/.test(listen),
  "listener.stop": /\n {4}stop\(\)/.test(listen),
  "listener.requestOldMessages": /\n {4}requestOldMessages\(threadType/.test(listen),
  "events of the messages": ["cipher_key", "message", "old_messages"].every((name) =>
    listen.includes(`this.emit("${name}"`),
  ),
  "a message": ["uidFrom", "isSelf"].every((n) => source("models/Message.js").includes(n)),
  "a message taken back": /hasOwn\(msg\.content, "deleteMsg"\)/.test(listen),
  ...Object.fromEntries(
    [
      ...["sendMessage", "sendFriendRequest", "findUser", "getUserInfo"],
      ...["getFriendRequestStatus", "getOwnId"],
    ].map((name) => [name, has(name)]),
  ),
  "text of a send as a string": /typeof message == "string"/.test(source("apis/sendMessage.js")),
  "an invitation, the words first": /function sendFriendRequest\(msg, userId\)/.test(
    source("apis/sendFriendRequest.js"),
  ),
  "nobody with this number": /code != 216/.test(source("apis/findUser.js")),
  "kinds of messages": ["chat.photo", "share.file", "chat.voice", "chat.sticker"].every((kind) =>
    source("utils.js").includes(`"${kind}"`),
  ),
  "the name of an error": /ZcaApiError/.test(source("Errors/ZaloApiError.js")),
  abort: /abort/.test(source("apis/loginQR.js")),
  "codes of the events":
    LoginQRCallbackEventType.QRCodeDeclined === 3 && LoginQRCallbackEventType.GotLoginInfo === 4,
  "people and groups": ThreadType.User === 0 && ThreadType.Group === 1,
  "close codes": /3000/.test(listen) && /3003/.test(listen),
  "refusal text": /Đăng nhập thất bại/.test(source("zalo.js")),
};
for (const [name, there] of Object.entries(checks)) console.log(there ? "ok  " : "GONE", name);
process.exitCode = Object.values(checks).every(Boolean) ? 0 : 1;
