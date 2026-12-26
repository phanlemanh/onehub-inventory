#!/usr/bin/env node
// Ten minutes with the real Zalo, before row ZL-8b is designed: how does a picture with words arrive on a phone?
// The owner starts it, scans one code with the test Zalo, types the second number, and types «g» for each of five
// sends (SP-3: one press, one message, of one picture and its words). The session lives in memory only: no key, phone
// number, name or message id is written anywhere. ket-qua.jsonl only grows, one line before a send, one after it and one
// for each answer: stopped at any moment and started again, it goes on from there and sends nothing twice. An error of
// Zalo ends the run; a warning on the phone ends it for good. `dien-lai` rehearses all that with a fake Zalo.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const rehearsal = process.argv[2] === "dien-lai";

const UNIT = (n) =>
  `${n}. Căn hộ · 2 phòng ngủ · 75 m²\nToà S1.0${n} · Dự án [MAU] Dự án A\nHướng Tây Bắc · Một phần nội thất · Tầng thấp\nGiá chào ${n + 3},43 tỷ`;
const units = (count) =>
  [`Em gửi anh/chị ${count} căn phù hợp:`, ...Array.from({ length: count }, (_, i) => UNIT(i + 1))].join("\n\n");
/** Words of exactly `size` characters that end with their own size, so a cut is seen on the phone. */
export function wordsOf(size) {
  const end = `\n\nHẾT ${size}`;
  return units(20).slice(0, size - end.length) + end;
}

const COUNT = { key: "so_tin", ask: "Điện thoại nhận mấy tin? (gõ số)", ok: /^\d{1,2}$/ };
const yes = (key, ask) => ({ key, ask: `${ask} (c = có, k = không)`, ok: /^[ck]$/ });
/** Asked first after every send: Zalo is not to be tried any further once it has objected. */
const WARNED = yes("canh_bao", "Zalo của số thử có cảnh báo, đòi xác minh hay tự đăng xuất không?");
export const STEPS = [
  { id: "mot-anh", say: "một ảnh, lời ngắn của một căn", files: ["bia.jpg"], text: units(1),
    ask: [COUNT, yes("loi_duoi_anh", "Lời nằm ngay dưới ảnh, cùng một khung?"), yes("net", "Mở to ảnh, đọc được dòng 4 (nhỏ nhất)?")] },
  { id: "loi-1000", say: "một ảnh, lời dài 1.000 ký tự", files: ["bia.jpg"], text: wordsOf(1000),
    ask: [COUNT, yes("du_loi", "Thấy chữ «HẾT 1000» ở cuối lời, kể cả sau khi bấm xem thêm?")] },
  { id: "loi-2000", say: "một ảnh, lời dài 2.000 ký tự", files: ["bia.jpg"], text: wordsOf(2000),
    ask: [COUNT, yes("du_loi", "Thấy chữ «HẾT 2000» ở cuối lời?")] },
  { id: "ghep", say: "một ảnh ghép sáu căn có đánh số, lời của sáu căn", files: ["ghep-6-can.jpg"], text: units(6),
    ask: [COUNT, yes("doc_so", "Chưa mở to ảnh đã đọc được số 1 đến 6?"), yes("de_hieu", "Nhìn là biết căn nào ứng với ảnh nào?")] },
  { id: "webp", say: "một ảnh kiểu WebP, lời ngắn", files: ["bia.webp"], text: units(1),
    ask: [COUNT, yes("hien", "Ảnh hiện bình thường?")] },
].map((step) => ({ ...step, ask: [WARNED, ...step.ask] }));

const picture = (name) => {
  const data = readFileSync(join(here, "anh", name));
  return { data, filename: name, metadata: { totalSize: data.length, width: 1280, height: name.startsWith("ghep") ? 1280 : 960 } };
};
/** How many answers of Zalo came back: the words and each picture. Their ids are not kept. */
const answersOf = (answer) => (answer?.message ? 1 : 0) + (answer?.attachment?.length ?? 0);

/** A reason for the owner to read; anything else a library throws is told in one plain sentence. */
class Told extends Error {}
const CODES = 3;

async function realSession(folder) {
  const library = createRequire(join(root, "services/zalo/package.json")).resolve("zca-js");
  const { Zalo, LoginQRCallbackEventType: Seen } = await import(pathToFileURL(library).href);
  const zalo = new Zalo({ logging: false, checkUpdate: false, selfListen: false });
  let codes = 0;
  return zalo.loginQR({}, (event) => {
    if (event.type === Seen.QRCodeGenerated) {
      const page = join(folder, "ma.html");
      writeFileSync(page, `<meta charset=utf-8><title>Quét mã</title><body style="font:20px sans-serif;text-align:center"><p>Mở Zalo của số thử, quét mã này</p><img width=320 src="data:image/png;base64,${event.data.image}">`);
      spawnSync("open", [page]);
    }
    if (event.type === Seen.QRCodeScanned) console.log("Đã quét. Bấm đồng ý trên điện thoại.");
    if (event.type === Seen.QRCodeExpired) {
      codes += 1;
      if (codes < CODES) event.actions.retry?.();
      else event.actions.abort();
    }
    if (event.type === Seen.QRCodeDeclined) event.actions.abort();
  });
}

/** What the file already says of each step, its lines put together. A line that cannot be read stops the run. */
export function readBack(file) {
  const known = {};
  if (!existsSync(file)) return known;
  for (const [i, line] of readFileSync(file, "utf8").split("\n").entries()) {
    if (!line) continue;
    let part;
    try {
      part = JSON.parse(line);
    } catch {
      throw new Told(`Dòng ${i + 1} của ket-qua.jsonl đọc không được. Chưa gửi gì thêm.`);
    }
    known[part.buoc] = { ...known[part.buoc], ...part };
  }
  return known;
}
const answered = (step, line) => step.ask.every((a) => line?.[a.key] !== undefined);

const STOP = "DỪNG HẲN: Zalo đã cảnh báo. Không gửi thêm gì. Báo phiên Claude đang mở buổi thử.";

/** The steps from where the file stands. `open` signs in and gives the receiver; it runs only when a send is left. */
export async function run({ file, question, open, say = console.log }) {
  const known = readBack(file);
  const keep = (id, part) => {
    known[id] = { ...known[id], ...part };
    appendFileSync(file, `${JSON.stringify({ buoc: id, ...part })}\n`);
  };
  if (Object.keys(known).length) {
    const done = STEPS.filter((step) => answered(step, known[step.id])).length;
    say(`Làm tiếp lần trước: đã xong ${done}/${STEPS.length} bước. Bước nào đã gõ g thì không gửi lại.`);
  }
  if (Object.values(known).some((line) => line.canh_bao === "c")) throw new Told(STOP);
  // Before anything is asked: a picture that is not there must not look like an error of Zalo.
  const pictures = new Map(STEPS.map((step) => [step.id, step.files.map(picture)]));
  let to = null;
  for (const [i, step] of STEPS.entries()) {
    if (answered(step, known[step.id])) continue;
    if (!known[step.id]) {
      to ??= await open().catch((error) => {
        if (error instanceof Stopped) throw error;
        const why = error instanceof Told ? error.message : "Đăng nhập hay hỏi Zalo không xong.";
        throw new Told(`${why} Lần này chưa gửi gì. Chạy lại đúng dòng lệnh ấy và quét lại mã.`);
      });
      await question(`\n${i + 1}/${STEPS.length} · Gõ g rồi Enter để gửi ${step.say}.`, /^g$/);
      const attachments = pictures.get(step.id);
      const start = Date.now();
      keep(step.id, { luc: new Date().toISOString(), so_anh: step.files.length, so_ky_tu: step.text.length, gui: "chua-ro" });
      try {
        const answer = await to.send({ msg: step.text, attachments });
        keep(step.id, { gui: "duoc", zalo_tra: answersOf(answer), ms: Date.now() - start });
        say(`Đã gửi sau ${Date.now() - start} ms. Xem điện thoại rồi trả lời.`);
      } catch (error) {
        if (error instanceof Stopped) throw error;
        keep(step.id, { gui: "loi", ma: typeof error?.code === "number" ? error.code : null, ms: Date.now() - start });
        say("Zalo báo lỗi. Điện thoại vẫn có thể đã nhận một phần, trả lời theo thứ thấy trên máy.");
      }
    } else say(`\n${i + 1}/${STEPS.length} · Lần trước đã gõ g để gửi ${step.say}. Xem lại tin ấy trên điện thoại; không có thì gõ 0 rồi k.`);
    for (const ask of step.ask) {
      if (known[step.id][ask.key] === undefined) keep(step.id, { [ask.key]: await question(ask.ask, ask.ok) });
      if (known[step.id].canh_bao === "c") throw new Told(STOP);
    }
    if (known[step.id].gui === "loi" && i < STEPS.length - 1)
      throw new Told(`Zalo báo lỗi (mã ${known[step.id].ma ?? "không có"}) ở bước ${i + 1}. Lần chạy này không gửi thêm. Hỏi phiên Claude trước khi chạy lại.`);
  }
}

/** The rehearsal pulls the plug with this one. */
class Stopped extends Error {}

/** What the library hands over may have no prototype (seen in row ZL-7): the fake answers the same way. */
const bare = (fields) => Object.assign(Object.create(null), fields);

/** What a person types when all goes well: no warning, one message, yes to the rest. */
const said = (text, ok) => (text.startsWith(WARNED.ask) ? "k" : ["g", "1", "c"].find((word) => ok.test(word)));

/** Zalo objects at each step in turn. A warning is final; after an error only the next start goes on. */
async function objections(folder) {
  let wrong = 0;
  for (const kind of ["canh-bao", "loi"])
    for (const at of STEPS.keys()) {
      const file = join(folder, `${kind}-${at}.jsonl`);
      const sent = [];
      const attempt = () =>
        run({
          file,
          say: () => {},
          question: async (text, ok) =>
            kind === "canh-bao" && text.startsWith(WARNED.ask) && sent.length === at + 1 ? "c" : said(text, ok),
          open: async () => ({
            send: async ({ msg }) => {
              sent.push(msg);
              if (kind === "loi" && sent.length === at + 1) throw Object.assign(new Error("no"), { code: 221 });
              return bare({ message: null, attachment: [bare({ msgId: 2 })] });
            },
          }),
        }).then(() => "xong", (error) => (error instanceof Told ? "dừng" : "lạ"));
      const last = at === STEPS.length - 1;
      const first = await attempt();
      const afterFirst = sent.length;
      const second = await attempt();
      const right =
        kind === "canh-bao"
          ? first === "dừng" && second === "dừng" && afterFirst === at + 1 && sent.length === at + 1
          : first === (last ? "xong" : "dừng") && second === "xong" && afterFirst === at + 1 && sent.length === STEPS.length;
      if (!right) wrong += 1;
    }
  return wrong;
}

/** Stops at every moment there is, starts again, and counts what the fake Zalo was given. */
async function rehearse(folder) {
  const moments = STEPS.length * 2 + STEPS.reduce((sum, step) => sum + step.ask.length, 0);
  let wrong = 0;
  for (let stop = 0; stop <= moments; stop += 1) {
    const file = join(folder, `${stop}.jsonl`);
    const sent = [];
    let left = stop;
    const tick = () => {
      if (left-- === 0) throw new Stopped();
    };
    const attempt = () =>
      run({
        file,
        say: () => {},
        question: async (text, ok) => (tick(), said(text, ok)),
        open: async () => ({ send: async ({ msg }) => (sent.push(msg), tick(), bare({ message: bare({ msgId: 1 }), attachment: [bare({ msgId: 2 })] })) }),
      });
    let before = "";
    await attempt().catch((error) => {
      if (!(error instanceof Stopped)) throw error;
      before = existsSync(file) ? readFileSync(file, "utf8") : "";
    });
    left = Infinity;
    await attempt();
    const whole = readFileSync(file, "utf8");
    const known = readBack(file);
    const right =
      sent.length === STEPS.length &&
      STEPS.every((step, i) => sent[i] === step.text && answered(step, known[step.id])) &&
      whole.startsWith(before);
    if (!right) wrong += 1;
    await run({ file, say: () => {}, question: () => Promise.reject(new Error("asked again")), open: () => Promise.reject(new Error("signed in again")) });
    if (readFileSync(file, "utf8") !== whole) wrong += 1;
  }
  wrong += await objections(folder);
  console.log(wrong ? `dien-lai: HỎNG ${wrong} chỗ` : `dien-lai: đủ ${STEPS.length} bước, dừng ở ${moments + 1} chỗ rồi làm tiếp đều đúng, không gửi lại; Zalo cảnh báo hay báo lỗi ở bước nào thì dừng ở bước ấy`);
  return wrong ? 1 : 0;
}

async function main() {
  const folder = mkdtempSync(join(tmpdir(), "zalo-do-anh-"));
  process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
  if (rehearsal) process.exit(await rehearse(folder));

  const file = join(here, "ket-qua.jsonl");
  const lines = createInterface({ input: process.stdin, output: process.stdout });
  const stop = () => {
    console.log("\nĐã dừng, kết quả tới đây còn nguyên. Chạy lại đúng dòng lệnh ấy để làm tiếp.");
    process.exit(130);
  };
  lines.on("SIGINT", stop);
  process.on("SIGINT", stop);
  const question = async (text, ok) => {
    for (;;) {
      const said = (await lines.question(`${text} `)).trim().toLowerCase();
      if (ok.test(said)) return said;
      console.log("Gõ lại giúp tôi.");
    }
  };
  const open = async () => {
    const session = await realSession(folder);
    if (!session) throw new Error("no session");
    const phone = await question("Số Zalo thứ hai, người nhận (không lưu lại):", /^0\d{9}$/);
    const person = await session.findUser(phone);
    if (!person?.uid) throw new Told("Không tìm ra số ấy trên Zalo.");
    const to = String(person.uid);
    const name = person.display_name || person.zalo_name || "(không có tên)";
    if ((await question(`Zalo của số này tên là «${name}». Đúng người nhận không? (c = có, k = không)`, /^[ck]$/)) === "k")
      throw new Told("Không đúng người.");
    const friend = await session.getFriendRequestStatus(to);
    if (friend?.is_friend !== 1) throw new Told("Hai số chưa là bạn. Kết bạn trên điện thoại trước.");
    return { send: (words) => session.sendMessage(words, to, 0) };
  };
  await run({ file, question, open });
  // What is on the disk, not what this run remembers: nothing is to be cleared away before it is there.
  const kept = readBack(file);
  if (!STEPS.every((step) => answered(step, kept[step.id]))) throw new Told("Bản ghi chưa đủ. Khoan dọn gì cả.");
  console.log(`\nXong ${STEPS.length}/${STEPS.length} bước. Bản ghi đã lưu đủ, không có số điện thoại hay tên:\n${file}
Giờ mới dọn: trên điện thoại của số thử, mở phần quản lý thiết bị đăng nhập của Zalo và đăng xuất phiên máy tính vừa thêm.
Rồi báo phiên Claude «đo xong». Đừng xoá thư mục này trước khi phiên ấy đã chép bản ghi.`);
  process.exit(0);
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main().catch((error) => {
    console.error(`Dừng: ${error instanceof Told ? error.message : "lỗi lạ. Kết quả tới đây còn nguyên; chạy lại đúng dòng lệnh ấy để làm tiếp."}`);
    process.exit(1);
  });
