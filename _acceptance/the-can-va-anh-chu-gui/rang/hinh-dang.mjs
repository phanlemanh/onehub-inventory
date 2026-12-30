// The shape of what the real Zalo sends, for the trial of the owner: the name, the kind and the length of each field of a message
// that is not plain text. Never a word, a number, an address or who wrote. Loaded before the service with `node --import`, so the
// product runs as it is. One line per message goes into the file HINH_DANG names. Whatever goes wrong here costs the shape, never
// the message or the service.
import { EventEmitter } from "node:events";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

/** A name Zalo gave a field. Anything else could be somebody's number or words, and is only counted. */
const NAME = /^[A-Za-z_]{1,30}$/;
const TYPE = /^[A-Za-z][A-Za-z.]{0,39}$/;
const OTHER = "(other names)";

function named(value, shape) {
  const names = Object.keys(value);
  const others = names.filter((name) => !NAME.test(name)).length;
  return {
    ...Object.fromEntries(
      names.filter((name) => NAME.test(name)).map((name) => [name, shape(value[name], name)]),
    ),
    ...(others > 0 && { [OTHER]: others }),
  };
}

/** What a value looks like. Only `params`, which Zalo writes as text, is opened. */
function shapeOf(value, name) {
  if (value === null || value === undefined) return String(value);
  if (typeof value === "string") {
    if (name === "params")
      try {
        const held = JSON.parse(value);
        if (typeof held === "object" && held !== null)
          return { text: value.length, holds: named(held, (one) => shapeOf(one)) };
      } catch {
        // Not an object after all: its length says enough.
      }
    return value.length;
  }
  if (Array.isArray(value)) return { list: value.length };
  return typeof value === "object" ? named(value, shapeOf) : typeof value;
}

export function shapeLine(message) {
  const { msgType, content, quote } = message.data;
  return {
    type: typeof msgType === "string" && TYPE.test(msgType) ? msgType : OTHER,
    own: message.isSelf === true,
    content: shapeOf(content),
    ...(quote && typeof quote === "object" && { quote: Object.keys(named(quote, () => 0)) }),
  };
}

const file = process.env.HINH_DANG;
if (file) {
  const { emit } = EventEmitter.prototype;
  EventEmitter.prototype.emit = function (event, ...said) {
    try {
      const data = event === "message" ? said[0]?.data : undefined;
      if (data?.msgType && typeof data.content === "object" && data.content !== null) {
        mkdirSync(dirname(file), { recursive: true });
        appendFileSync(file, `${JSON.stringify(shapeLine(said[0]))}\n`);
      }
    } catch {
      // No shape this time.
    }
    return emit.call(this, event, ...said);
  };
}
